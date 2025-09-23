const express = require('express');
const router = express.Router();

// Import middlewares
const { uploadSingle, validateFileSize, requireFile } = require('../middlewares/multerMiddleware');
const { verifyToken } = require('../middlewares/authMiddleware');
const { 
  uploadLimiter, 
  generalLimiter 
} = require('../middlewares/rateLimitMiddleware');

// Import controller
const userController = require('../controllers/userController');

// Import validators (we'll create this if needed)
// const { validateUpload } = require('../validators/userValidator');

/**
 * @swagger
 * /users/edit-profile:
 *   put:
 *     summary: Edit user profile data
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *           enum: [ringkasan, pengalaman, keterampilan, pendidikan, noTelpon, notelpon, notelp, notelepon]
 *         description: Field to update
 *         example: "ringkasan"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               ringkasan:
 *                 type: string
 *                 example: "Experienced professional with 5+ years in software development"
 *               pengalaman:
 *                 type: string
 *                 example: "Senior Developer at Tech Company (2020-2024)"
 *               keterampilan:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["JavaScript", "Node.js", "React", "PostgreSQL"]
 *               pendidikan:
 *                 type: string
 *                 example: "S1 Teknik Informatika - Universitas Indonesia"
 *               noTelpon:
 *                 type: string
 *                 example: "081234567890"
 *             additionalProperties: false
 *     responses:
 *       200:
 *         description: Profile updated successfully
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
 *                   example: "Profile berhasil diperbarui"
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *       400:
 *         description: Invalid query parameter or validation error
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
 *       429:
 *         description: Too many requests
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.put('/edit-profile', 
    verifyToken,
    generalLimiter,
    userController.editProfile
);

/**
 * @swagger
 * /users/upload/{uploadType}:
 *   post:
 *     summary: Upload file to Cloudflare R2 and update user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uploadType
 *         required: true
 *         schema:
 *           type: string
 *           enum: [profilePicture, cv]
 *         description: Type of file to upload
 *         example: "profilePicture"
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: File to upload (max 2MB for profilePicture, max 5MB for CV)
 *     responses:
 *       201:
 *         description: File uploaded successfully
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
 *                   example: "File berhasil diupload"
 *                 data:
 *                   type: object
 *                   properties:
 *                     fileUrl:
 *                       type: string
 *                       example: "https://r2.cloudflare.com/profile/user123.jpg"
 *                     fileName:
 *                       type: string
 *                       example: "user123.jpg"
 *                     fileSize:
 *                       type: integer
 *                       example: 1024576
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *       400:
 *         description: Invalid upload type, file missing, or validation error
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
 *       413:
 *         description: File too large
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       415:
 *         description: Unsupported file type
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
router.post('/upload/:uploadType', 
    verifyToken,                    // Require authentication
    uploadLimiter,                  // Rate limit file uploads
    uploadSingle('file'),           // Handle file upload - universal field name
    requireFile,                    // Ensure file is present
    validateFileSize,               // Validate file size per type
    userController.uploadFile       // Handle upload logic
);


module.exports = router;
