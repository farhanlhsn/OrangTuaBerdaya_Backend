const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { 
  jobLimiter, 
  searchLimiter, 
  generalLimiter 
} = require('../middlewares/rateLimitMiddleware');

/**
 * @swagger
 * /jobs:
 *   get:
 *     summary: Get list of jobs with filtering and pagination
 *     tags: [Jobs]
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
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [tanggalPosting, deadline, judulPosisi, gaji]
 *           default: tanggalPosting
 *         description: Sort by field
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Search query (searches in title and description)
 *         example: "frontend developer"
 *       - in: query
 *         name: kategori
 *         schema:
 *           type: string
 *         description: Job category
 *         example: "Technology"
 *       - in: query
 *         name: lokasi
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *         style: form
 *         explode: false
 *         description: Job locations (comma-separated)
 *         example: "Jakarta,Bandung"
 *       - in: query
 *         name: tipeKerja
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *             enum: [FULL_TIME, PART_TIME, REMOTE, HYBRID, FLEXIBLE]
 *         style: form
 *         explode: false
 *         description: Work types (comma-separated)
 *         example: "FULL_TIME,REMOTE"
 *       - in: query
 *         name: jadwalKerja
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *             enum: [FULL_TIME, PART_TIME, SHIFT, FLEXIBLE, ON_CALL]
 *         style: form
 *         explode: false
 *         description: Schedule types (comma-separated)
 *       - in: query
 *         name: status
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *             enum: [DRAFT, ACTIVE, CLOSED, EXPIRED, CANCELLED]
 *         style: form
 *         explode: false
 *         description: Job statuses (comma-separated)
 *         example: "ACTIVE"
 *       - in: query
 *         name: gaji
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *             enum: [BELOW_3JT, RANGE_3JT_5JT, RANGE_5JT_10JT, RANGE_10JT_20JT, ABOVE_20JT, NEGOTIABLE]
 *         style: form
 *         explode: false
 *         description: Salary ranges (comma-separated)
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter jobs posted from this date
 *         example: "2024-01-01"
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter jobs posted until this date
 *         example: "2024-12-31"
 *     responses:
 *       200:
 *         description: Jobs retrieved successfully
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
 *                   example: "Jobs retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     jobs:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Job'
 *                     pagination:
 *                       $ref: '#/components/schemas/PaginationMeta'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       429:
 *         description: Too many requests
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/', searchLimiter, jobController.listJobs);

/**
 * @swagger
 * /jobs/{jobId}:
 *   get:
 *     summary: Get job details by ID
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Job ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Job details retrieved successfully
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
 *                   example: "Job details retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     job:
 *                       allOf:
 *                         - $ref: '#/components/schemas/Job'
 *                         - type: object
 *                           properties:
 *                             company:
 *                               $ref: '#/components/schemas/Company'
 *       404:
 *         description: Job not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       429:
 *         description: Too many requests
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/:jobId', searchLimiter, jobController.getJob);

// Protected routes - require authentication
/**
 * @swagger
 * /jobs:
 *   post:
 *     summary: Create new job listing
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateJobRequest'
 *     responses:
 *       201:
 *         description: Job created successfully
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
 *                   example: "Job created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     job:
 *                       $ref: '#/components/schemas/Job'
 *       400:
 *         description: Validation error or missing company profile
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
 *         description: Only PemberiKerja can create jobs
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       429:
 *         description: Too many requests
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/', verifyToken, jobLimiter, jobController.createJob);

/**
 * @route GET /api/jobs/my/listings
 * @desc Get current user's job listings
 * @access Private (PemberiKerja only)
 * @returns {Object} User's job listings
 * @throws {CustomError} - 401 if not authenticated
 * @throws {CustomError} - 403 if not PemberiKerja
 */
router.get('/my/listings', verifyToken, searchLimiter, jobController.getMyJobs);

/**
 * @route PUT /api/jobs/:jobId
 * @desc Update job listing
 * @access Private (Owner only)
 * @param {string} jobId - Job ID
 * @param {Object} req.body - Updated job data
 * @returns {Object} Updated job
 * @throws {CustomError} - 401 if not authenticated
 * @throws {CustomError} - 403 if not owner
 * @throws {CustomError} - 404 if job not found
 */
router.put('/:jobId', verifyToken, jobLimiter, jobController.updateJob);

/**
 * @route DELETE /api/jobs/:jobId
 * @desc Delete job listing (soft delete)
 * @access Private (Owner only)
 * @param {string} jobId - Job ID
 * @returns {Object} Success message
 * @throws {CustomError} - 401 if not authenticated
 * @throws {CustomError} - 403 if not owner
 * @throws {CustomError} - 404 if job not found
 */
router.delete('/:jobId', verifyToken, generalLimiter, jobController.deleteJob);

module.exports = router;
