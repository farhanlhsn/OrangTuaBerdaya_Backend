// routes/adminRoute.js
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { 
  adminLimiter, 
  verificationLimiter, 
  searchLimiter 
} = require('../middlewares/rateLimitMiddleware');

// All admin routes require authentication and rate limiting
router.use(verifyToken);
router.use(adminLimiter);

/**
 * @swagger
 * /admin/companies/pending:
 *   get:
 *     summary: Get all companies pending verification
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Pending companies retrieved successfully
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
 *                   example: "Pending companies retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     companies:
 *                       type: array
 *                       items:
 *                         allOf:
 *                           - $ref: '#/components/schemas/Company'
 *                           - type: object
 *                             properties:
 *                               user:
 *                                 type: object
 *                                 properties:
 *                                   userId:
 *                                     type: integer
 *                                   nama:
 *                                     type: string
 *                                   email:
 *                                     type: string
 *                                   tanggalDaftar:
 *                                     type: string
 *                                     format: date-time
 *       401:
 *         description: Not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Only Admin can access this endpoint
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/companies/pending', searchLimiter, adminController.getPendingCompanies);

/**
 * @route GET /api/admin/companies/stats
 * @desc Get verification statistics
 * @access Private (Admin only)
 * @returns {Object} Verification statistics
 * @throws {CustomError} - 401 if not authenticated
 * @throws {CustomError} - 403 if not admin
 */
router.get('/companies/stats', searchLimiter, adminController.getVerificationStats);

/**
 * @route GET /api/admin/companies
 * @desc Get all companies with filtering and pagination
 * @access Private (Admin only)
 * @param {string} req.query.status - Filter by verification status (PENDING, VERIFIED, REJECTED)
 * @param {number} req.query.page - Page number (default: 1)
 * @param {number} req.query.limit - Items per page (default: 20, max: 100)
 * @returns {Object} Paginated list of companies
 * @throws {CustomError} - 401 if not authenticated
 * @throws {CustomError} - 403 if not admin
 */
router.get('/companies', searchLimiter, adminController.getAllCompanies);

/**
 * @route GET /api/admin/companies/:companyId
 * @desc Get detailed company information for verification
 * @access Private (Admin only)
 * @param {string} companyId - Company ID
 * @returns {Object} Detailed company information
 * @throws {CustomError} - 401 if not authenticated
 * @throws {CustomError} - 403 if not admin
 * @throws {CustomError} - 404 if company not found
 */
router.get('/companies/:companyId', searchLimiter, adminController.getCompanyDetails);

/**
 * @swagger
 * /admin/companies/{companyId}/verify:
 *   post:
 *     summary: Verify a company profile
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: companyId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Company ID
 *         example: 1
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               notes:
 *                 type: string
 *                 description: Optional admin notes
 *                 example: "Company documents verified successfully"
 *     responses:
 *       200:
 *         description: Company verified successfully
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
 *                   example: "Company verified successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     company:
 *                       $ref: '#/components/schemas/Company'
 *       400:
 *         description: Company already verified or rejected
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
 *         description: Only Admin can verify companies
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Company not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/companies/:companyId/verify', verificationLimiter, adminController.verifyCompany);

/**
 * @route POST /api/admin/companies/:companyId/reject
 * @desc Reject a company profile verification
 * @access Private (Admin only)
 * @param {string} companyId - Company ID
 * @param {Object} req.body - Rejection data
 * @param {string} req.body.reason - Reason for rejection (required)
 * @param {string} req.body.notes - Optional admin notes
 * @returns {Object} Rejection result
 * @throws {CustomError} - 401 if not authenticated
 * @throws {CustomError} - 403 if not admin
 * @throws {CustomError} - 404 if company not found
 * @throws {CustomError} - 400 if company already verified/rejected
 * @throws {ZodError} - 400 if validation fails
 */
router.post('/companies/:companyId/reject', verificationLimiter, adminController.rejectCompany);

module.exports = router;
