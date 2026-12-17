import mongoose from 'mongoose';
import {
  APPLICATION_STATUSES,
  PRIORITIES,
  WORK_MODES,
} from '../constants/applicationConstants.js';

export { APPLICATION_STATUSES, PRIORITIES, WORK_MODES };

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      minlength: [2, 'Company name must be at least 2 characters'],
      maxlength: [100, 'Company name cannot exceed 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      minlength: [2, 'Job role must be at least 2 characters'],
      maxlength: [120, 'Job role cannot exceed 120 characters'],
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Status must be one of: Wishlist, Applied, Interviewing, Offer, Rejected',
      },
      default: 'Applied',
    },
    workMode: {
      type: String,
      enum: {
        values: WORK_MODES,
        message: 'Work mode must be one of: Remote, Hybrid, Onsite',
      },
      default: 'Remote',
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITIES,
        message: 'Priority must be one of: Low, Medium, High',
      },
      default: 'Medium',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters'],
      default: '',
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Job URL cannot exceed 500 characters'],
      default: '',
      validate: {
        validator(value) {
          if (!value) return true;
          try {
            const parsed = new URL(value);
            return parsed.protocol === 'http:' || parsed.protocol === 'https:';
          } catch {
            return false;
          }
        },
        message: 'Job URL must be a valid http:// or https:// URL',
      },
    },
    salaryMin: {
      type: Number,
      min: [0, 'Minimum salary cannot be negative'],
      default: null,
    },
    salaryMax: {
      type: Number,
      min: [0, 'Maximum salary cannot be negative'],
      default: null,
      validate: {
        validator(value) {
          if (value === null || value === undefined || this.salaryMin === null || this.salaryMin === undefined) {
            return true;
          }
          return value >= this.salaryMin;
        },
        message: 'Maximum salary must be greater than or equal to minimum salary',
      },
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    contactName: {
      type: String,
      trim: true,
      maxlength: [100, 'Contact name cannot exceed 100 characters'],
      default: '',
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [150, 'Contact email cannot exceed 150 characters'],
      default: '',
      validate: {
        validator(value) {
          if (!value) return true;
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        },
        message: 'Contact email must be a valid email address',
      },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
      default: '',
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ status: 1, appliedDate: -1 });
applicationSchema.index({ followUpDate: 1 });

export const Application = mongoose.model('Application', applicationSchema);
