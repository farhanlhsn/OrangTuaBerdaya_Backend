// middlewares/rateLimitMiddleware.js
const rateLimit = require('express-rate-limit');

/**
 * Rate limiter for authentication routes (login, register, etc.)
 * More restrictive to prevent brute force attacks
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: {
    error: 'Too many authentication attempts from this IP, please try again after 15 minutes.',
    code: 'RATE_LIMIT_EXCEEDED',
    retryAfter: 15 * 60 // seconds
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skipSuccessfulRequests: false, // Don't skip successful requests
  skipFailedRequests: false, // Don't skip failed requests
});

/**
 * Rate limiter for password reset and email verification
 * Prevent spam of password reset emails
 */
const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Limit each IP to 3 email requests per hour
  message: {
    error: 'Too many email requests from this IP, please try again after 1 hour.',
    code: 'EMAIL_RATE_LIMIT_EXCEEDED',
    retryAfter: 60 * 60 // seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Skip successful requests
});

/**
 * Rate limiter for file upload routes
 * Prevent abuse of file upload endpoints
 */
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 upload requests per 15 minutes
  message: {
    error: 'Too many file upload requests from this IP, please try again after 15 minutes.',
    code: 'UPLOAD_RATE_LIMIT_EXCEEDED',
    retryAfter: 15 * 60 // seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Rate limiter for admin routes
 * Moderate limits for admin operations
 */
const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 admin requests per 15 minutes
  message: {
    error: 'Too many admin requests from this IP, please try again after 15 minutes.',
    code: 'ADMIN_RATE_LIMIT_EXCEEDED',
    retryAfter: 15 * 60 // seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Rate limiter for job creation and updates
 * Prevent spam job postings
 */
const jobLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 job operations per hour
  message: {
    error: 'Too many job posting requests from this IP, please try again after 1 hour.',
    code: 'JOB_RATE_LIMIT_EXCEEDED',
    retryAfter: 60 * 60 // seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Rate limiter for company verification requests
 * Very restrictive to prevent abuse
 */
const verificationLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 3, // Limit each IP to 3 verification requests per day
  message: {
    error: 'Too many verification requests from this IP, please try again after 24 hours.',
    code: 'VERIFICATION_RATE_LIMIT_EXCEEDED',
    retryAfter: 24 * 60 * 60 // seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * General API rate limiter
 * Applied to all routes as a baseline protection
 */
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per 15 minutes
  message: {
    error: 'Too many requests from this IP, please try again after 15 minutes.',
    code: 'GENERAL_RATE_LIMIT_EXCEEDED',
    retryAfter: 15 * 60 // seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Strict rate limiter for sensitive operations
 * For operations like account deletion, role changes, etc.
 */
const strictLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Limit each IP to 5 sensitive operations per hour
  message: {
    error: 'Too many sensitive operations from this IP, please try again after 1 hour.',
    code: 'STRICT_RATE_LIMIT_EXCEEDED',
    retryAfter: 60 * 60 // seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Rate limiter for search and listing endpoints
 * Higher limits for read operations
 */
const searchLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // Limit each IP to 500 search requests per 15 minutes
  message: {
    error: 'Too many search requests from this IP, please try again after 15 minutes.',
    code: 'SEARCH_RATE_LIMIT_EXCEEDED',
    retryAfter: 15 * 60 // seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Skip successful requests for search
});

module.exports = {
  authLimiter,
  emailLimiter,
  uploadLimiter,
  adminLimiter,
  jobLimiter,
  verificationLimiter,
  generalLimiter,
  strictLimiter,
  searchLimiter
};
