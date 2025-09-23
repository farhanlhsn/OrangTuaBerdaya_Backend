// src/utils/apiResponse.js (CommonJS)
class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = 'HttpError';
    this.statusCode = statusCode;
  }
}

/**
 * Success response helper - returns object (not direct response)
 */
function successResponse(message, data = null, statusCode = 200) {
  const payload = { success: true, statusCode, message };
  if (data !== null) payload.data = data;
  return payload;
}

/**
 * Error response helper - returns object (not direct response)
 */
function errorResponse(message, statusCode = 500, errors = null) {
  const payload = { success: false, statusCode, message };
  if (errors !== null) payload.errors = errors;
  return payload;
}

/**
 * Direct response helpers (for backward compatibility)
 */
function ok(res, message, data = null) {
  const payload = successResponse(message, data, 200);
  res.status(200).json(payload);
}

function created(res, message, data = null) {
  const payload = successResponse(message, data, 201);
  res.status(201).json(payload);
}

function badRequest(res, message, errors = null) {
  const payload = errorResponse(message, 400, errors);
  res.status(400).json(payload);
}

function unauthorized(res, message) {
  const payload = errorResponse(message, 401);
  res.status(401).json(payload);
}

function forbidden(res, message) {
  const payload = errorResponse(message, 403);
  res.status(403).json(payload);
}

function notFound(res, message) {
  const payload = errorResponse(message, 404);
  res.status(404).json(payload);
}

function internalError(res, message) {
  const payload = errorResponse(message, 500);
  res.status(500).json(payload);
}

module.exports = { 
  HttpError, 
  successResponse, 
  errorResponse,
  ok, 
  created,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  internalError
};
