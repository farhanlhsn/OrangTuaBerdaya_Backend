const express = require('express');
const router = express.Router();

// Middlewares
const { uploadSingle, requireFile, validateFileSize, uploadMultiple } = require('../middlewares/multerMiddleware');
const { verifyToken } = require('../middlewares/authMiddleware');
const { 
  uploadLimiter, 
  verificationLimiter, 
  generalLimiter, 
  searchLimiter 
} = require('../middlewares/rateLimitMiddleware');

// Controller
const companyController = require('../controllers/companyController');

/**
 * @swagger
 * /companies:
 *   post:
 *     summary: Create a new company profile
 *     tags: [Companies]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCompanyRequest'
 *     responses:
 *       201:
 *         description: Company created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Company profile created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     company:
 *                       $ref: '#/components/schemas/Company'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Only PemberiKerja can create company profiles
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: User already has a company profile
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
  '/',
  verifyToken,
  generalLimiter,
  companyController.createCompany
);

/**
 * @route PUT /api/companies/:companyId
 * @desc Update company profile (partial update)
 * @access Private
 */
router.put(
  '/:companyId',
  verifyToken,
  generalLimiter,
  companyController.updateCompany
);

/**
 * @route POST /api/companies/:companyId/logo
 * @desc Upload / replace company logo
 * @access Private
 * @file file - File to upload (field name: 'file')
 */
router.post(
  '/:companyId/logo',
  verifyToken,
  uploadLimiter,
  uploadSingle('file'),
  requireFile,
  validateFileSize, 
  companyController.uploadLogo
);

/**
 * @route DELETE /api/companies/:companyId/logo
 * @desc Delete company logo
 * @access Private
 */
router.delete(
  '/:companyId/logo',
  verifyToken,
  generalLimiter,
  companyController.deleteLogo
);

/**
 * @route GET /api/companies/:companyId
 * @desc Get single company by ID
 * @access Public
 */
router.get('/:companyId', searchLimiter, companyController.getCompany);

/**
 * @swagger
 * /companies:
 *   get:
 *     summary: Get all companies (public)
 *     tags: [Companies]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of items per page
 *       - in: query
 *         name: industri
 *         schema:
 *           type: string
 *         description: Filter by industry
 *         example: "Technology"
 *       - in: query
 *         name: ukuranPerusahaan
 *         schema:
 *           type: string
 *         description: Filter by company size
 *         example: "100-500 employees"
 *       - in: query
 *         name: verified
 *         schema:
 *           type: boolean
 *         description: Filter by verification status
 *         example: true
 *     responses:
 *       200:
 *         description: Companies retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Companies retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     companies:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Company'
 *                     pagination:
 *                       $ref: '#/components/schemas/PaginationMeta'
 *       429:
 *         description: Too many requests
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/', searchLimiter, companyController.getAllCompanies);

/**
 * @route POST /api/companies/:companyId/documents
 * @desc Upload multiple documents
 * @access Private
 */
router.post(
    '/:companyId/documents',
    verifyToken,
    uploadLimiter,
    (req, res, next) => { req.params.uploadType = 'companyDocs'; next(); },
    uploadMultiple('files', 10),
    requireFile,
    validateFileSize,
    companyController.uploadDokumenPendukung
  );

/**
 * @route POST /api/companies/request-verification
 * @desc Request company verification (after uploading documents)
 * @access Private (PemberiKerja only)
 * @returns {Object} Verification request result
 * @throws {CustomError} - 401 if not authenticated
 * @throws {CustomError} - 403 if not PemberiKerja
 * @throws {CustomError} - 400 if company already verified/pending or missing documents
 * @throws {CustomError} - 404 if company profile not found
 */
router.post('/request-verification', verifyToken, verificationLimiter, companyController.requestVerification);

module.exports = router;
