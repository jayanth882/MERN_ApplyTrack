import { ApiError } from '../utils/ApiError.js';

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err?.name === 'ValidationError') {
    const details = {};
    for (const [field, fieldErr] of Object.entries(err.errors || {})) {
      details[field] = fieldErr.message;
    }
    return res.status(400).json({
      error: 'Validation failed',
      details,
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      error: `Invalid value for ${err.path}`,
    });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Malformed JSON request body',
    });
  }

  console.error('[Unhandled Error]', err);
  return res.status(500).json({
    error: 'Internal server error',
  });
}
