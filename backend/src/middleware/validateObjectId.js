import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

/**
 * Rejects malformed MongoDB ObjectIds early with a clear 400 response.
 */
export function validateObjectId(req, _res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new ApiError(400, 'Invalid application ID format'));
  }
  return next();
}
