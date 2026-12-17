import {
  APPLICATION_STATUSES,
  PRIORITIES,
  WORK_MODES,
} from '../models/Application.js';
import { ApiError } from './ApiError.js';

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function parseOptionalNumber(rawValue, fieldLabel, errors, fieldName) {
  if (rawValue === undefined || rawValue === null || rawValue === '') {
    return null;
  }
  const num = Number(rawValue);
  if (!Number.isFinite(num) || num < 0) {
    errors[fieldName] = `${fieldLabel} must be a non-negative number`;
    return null;
  }
  return Math.round(num);
}

function parseOptionalDate(rawValue, fieldLabel, errors, fieldName) {
  if (rawValue === undefined || rawValue === null || rawValue === '') {
    return null;
  }
  const parsed = new Date(rawValue);
  if (Number.isNaN(parsed.getTime())) {
    errors[fieldName] = `${fieldLabel} must be a valid date`;
    return null;
  }
  return parsed;
}

/**
 * Normalizes and validates a create/update job application payload.
 * Throws ApiError(400) with field-level details when invalid.
 */
export function validateApplicationPayload(body = {}, { isUpdate = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a valid JSON object.');
  }

  const errors = {};
  const sanitized = {};

  if (!isUpdate || body.company !== undefined) {
    const company = typeof body.company === 'string' ? body.company.trim() : '';
    if (!company) {
      errors.company = 'Company name is required';
    } else if (company.length < 2 || company.length > 100) {
      errors.company = 'Company name must be between 2 and 100 characters';
    } else {
      sanitized.company = company;
    }
  }

  if (!isUpdate || body.role !== undefined) {
    const role = typeof body.role === 'string' ? body.role.trim() : '';
    if (!role) {
      errors.role = 'Job role is required';
    } else if (role.length < 2 || role.length > 120) {
      errors.role = 'Job role must be between 2 and 120 characters';
    } else {
      sanitized.role = role;
    }
  }

  if (body.status !== undefined) {
    if (!APPLICATION_STATUSES.includes(body.status)) {
      errors.status = `Status must be one of: ${APPLICATION_STATUSES.join(', ')}`;
    } else {
      sanitized.status = body.status;
    }
  } else if (!isUpdate) {
    sanitized.status = 'Applied';
  }

  if (body.workMode !== undefined) {
    if (!WORK_MODES.includes(body.workMode)) {
      errors.workMode = `Work mode must be one of: ${WORK_MODES.join(', ')}`;
    } else {
      sanitized.workMode = body.workMode;
    }
  }

  if (body.priority !== undefined) {
    if (!PRIORITIES.includes(body.priority)) {
      errors.priority = `Priority must be one of: ${PRIORITIES.join(', ')}`;
    } else {
      sanitized.priority = body.priority;
    }
  }

  if (body.location !== undefined) {
    const location = typeof body.location === 'string' ? body.location.trim() : '';
    if (location.length > 100) {
      errors.location = 'Location cannot exceed 100 characters';
    } else {
      sanitized.location = location;
    }
  }

  if (body.jobUrl !== undefined) {
    const jobUrl = typeof body.jobUrl === 'string' ? body.jobUrl.trim() : '';
    if (jobUrl && !isValidHttpUrl(jobUrl)) {
      errors.jobUrl = 'Job URL must start with http:// or https://';
    } else if (jobUrl.length > 500) {
      errors.jobUrl = 'Job URL cannot exceed 500 characters';
    } else {
      sanitized.jobUrl = jobUrl;
    }
  }

  if (body.salaryMin !== undefined) {
    sanitized.salaryMin = parseOptionalNumber(body.salaryMin, 'Minimum salary', errors, 'salaryMin');
  }

  if (body.salaryMax !== undefined) {
    sanitized.salaryMax = parseOptionalNumber(body.salaryMax, 'Maximum salary', errors, 'salaryMax');
  }

  if (
    sanitized.salaryMin !== undefined &&
    sanitized.salaryMin !== null &&
    sanitized.salaryMax !== undefined &&
    sanitized.salaryMax !== null &&
    sanitized.salaryMax < sanitized.salaryMin
  ) {
    errors.salaryMax = 'Maximum salary must be greater than or equal to minimum salary';
  }

  if (body.appliedDate !== undefined) {
    const appliedDate = parseOptionalDate(body.appliedDate, 'Applied date', errors, 'appliedDate');
    if (appliedDate) {
      sanitized.appliedDate = appliedDate;
    } else if (!errors.appliedDate && !isUpdate) {
      sanitized.appliedDate = new Date();
    }
  }

  if (body.followUpDate !== undefined) {
    sanitized.followUpDate = parseOptionalDate(body.followUpDate, 'Follow-up date', errors, 'followUpDate');
  }

  if (body.contactName !== undefined) {
    const contactName = typeof body.contactName === 'string' ? body.contactName.trim() : '';
    if (contactName.length > 100) {
      errors.contactName = 'Contact name cannot exceed 100 characters';
    } else {
      sanitized.contactName = contactName;
    }
  }

  if (body.contactEmail !== undefined) {
    const contactEmail = typeof body.contactEmail === 'string' ? body.contactEmail.trim().toLowerCase() : '';
    if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      errors.contactEmail = 'Contact email must be a valid email address';
    } else if (contactEmail.length > 150) {
      errors.contactEmail = 'Contact email cannot exceed 150 characters';
    } else {
      sanitized.contactEmail = contactEmail;
    }
  }

  if (body.notes !== undefined) {
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
    if (notes.length > 2000) {
      errors.notes = 'Notes cannot exceed 2000 characters';
    } else {
      sanitized.notes = notes;
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new ApiError(400, 'Validation failed. Please check the highlighted fields.', errors);
  }

  return sanitized;
}

/**
 * Escapes special RegExp characters in user search strings.
 */
export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
