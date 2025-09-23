/**
 * @file Custom error classes untuk aplikasi
 * 
 * File ini berisi definisi custom error classes yang digunakan di seluruh aplikasi.
 * Setiap error class memiliki statusCode dan properties khusus sesuai dengan jenis errornya.
 * 
 * Error classes ini akan ditangani oleh errorHandler middleware secara otomatis.
 * 
 * @example
 * // Menggunakan AuthError
 * const { AuthError } = require('../utils/errors');
 * throw new AuthError('Email atau password salah', 401, 'INVALID_CREDENTIALS');
 */

/**
 * Custom error class untuk authentication errors
 */
class AuthError extends Error {
    constructor(message, statusCode = 400, code = null) {
        super(message);
        this.name = 'AuthError';
        this.statusCode = statusCode;
        this.code = code;
    }
}

/**
 * Custom error class untuk validation errors
 */
class ValidationError extends Error {
    constructor(message, statusCode = 400, details = null) {
        super(message);
        this.name = 'ValidationError';
        this.statusCode = statusCode;
        this.details = details;
    }
}

/**
 * Custom error class untuk not found errors
 */
class NotFoundError extends Error {
    constructor(message = 'Resource not found', statusCode = 404) {
        super(message);
        this.name = 'NotFoundError';
        this.statusCode = statusCode;
    }
}

/**
 * Custom error class untuk forbidden errors
 */
class ForbiddenError extends Error {
    constructor(message = 'Access forbidden', statusCode = 403) {
        super(message);
        this.name = 'ForbiddenError';
        this.statusCode = statusCode;
    }
}

/**
 * Custom error class untuk general application errors
 */
class CustomError extends Error {
    constructor(message, statusCode = 400, code = null) {
        super(message);
        this.name = 'CustomError';
        this.statusCode = statusCode;
        this.code = code;
    }
}

module.exports = {
    AuthError,
    ValidationError,
    NotFoundError,
    ForbiddenError,
    CustomError
};
