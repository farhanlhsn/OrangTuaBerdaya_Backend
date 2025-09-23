/**
 * @file Middleware penanganan error terpusat untuk aplikasi Express.
 * WAJIB ditempatkan di akhir rantai middleware (setelah semua rute).
 */
const multer = require('multer');
const { ZodError } = require('zod');
const { HttpError, errorResponse } = require('../utils/apiResponse.js');
const { AuthError, ValidationError, NotFoundError, ForbiddenError, CustomError } = require('../utils/errors');

/**
 * Middleware Error Handler Utama.
 */
const errorHandler = (err, req, res, next) => {
  // Log error ke konsol untuk debugging.
  console.error(err);

  // 0) MulterError (upload)
  if (err instanceof multer.MulterError) {
    let msg = 'File upload error';
    switch (err.code) {
      case 'LIMIT_FILE_SIZE':
        msg = 'File too large';
        break;
      case 'LIMIT_FILE_COUNT':
        msg = 'Too many files';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        msg = 'Unexpected file field';
        break;
      default:
        msg = err.message || msg;
    }
    const response = errorResponse(msg, 400);
    return res.status(400).json(response);
  }

  // 1) HttpError (yang kamu lempar eksplisit)
  if (err instanceof HttpError) {
    const response = errorResponse(err.message, err.statusCode);
    return res.status(err.statusCode).json(response);
  }

  // 2) AuthError
  if (err instanceof AuthError) {
    const response = errorResponse(err.message, err.statusCode, { code: err.code });
    return res.status(err.statusCode).json(response);
  }

  // 3) ValidationError
  if (err instanceof ValidationError) {
    const response = errorResponse(err.message, err.statusCode, { details: err.details });
    return res.status(err.statusCode).json(response);
  }

  // 4) NotFoundError
  if (err instanceof NotFoundError) {
    const response = errorResponse(err.message, err.statusCode);
    return res.status(err.statusCode).json(response);
  }

  // 5) ForbiddenError
  if (err instanceof ForbiddenError) {
    const response = errorResponse(err.message, err.statusCode);
    return res.status(err.statusCode).json(response);
  }

  // 6) Zod validation error
  if (err instanceof ZodError) {
    const errorMessage = err.issues.map((e) => e.message).join(', ');
    const response = errorResponse(`Bad Request: ${errorMessage}`, 400, { details: err.issues });
    return res.status(400).json(response);
  }

  // 7) CustomError (umum di service)
  if (err instanceof CustomError) {
    const response = errorResponse(err.message, err.statusCode);
    return res.status(err.statusCode).json(response);
  }

  // 8) JSON parse error dari express.json()
  if (err instanceof SyntaxError && 'body' in err) {
    const response = errorResponse('Bad Request: Malformed JSON', 400);
    return res.status(400).json(response);
  }

  // 9) Fallback
  const isProduction = process.env.NODE_ENV === 'production';
  const statusCode = 500;
  const message = isProduction ? 'Internal Server Error' : err.message || 'An unexpected error occurred';
  const errorData = !isProduction ? { stack: err.stack } : null;
  const response = errorResponse(message, statusCode, errorData);
  return res.status(statusCode).json(response);
};

module.exports = errorHandler;
