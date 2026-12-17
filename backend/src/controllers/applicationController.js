import {
  Application,
  APPLICATION_STATUSES,
  PRIORITIES,
  WORK_MODES,
} from '../models/Application.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex, validateApplicationPayload } from '../utils/validation.js';

const SORT_MAP = {
  newest: { appliedDate: -1, createdAt: -1 },
  oldest: { appliedDate: 1, createdAt: 1 },
  updated: { updatedAt: -1 },
  company: { company: 1, role: 1 },
  followUp: { followUpDate: 1, appliedDate: -1 },
};

function buildFilterQuery(queryParams) {
  const filter = {};
  const { search, status, workMode, priority, followUpDue } = queryParams;

  if (status && status !== 'All') {
    if (!APPLICATION_STATUSES.includes(status)) {
      throw new ApiError(400, `Invalid status filter: ${status}`);
    }
    filter.status = status;
  }

  if (workMode && workMode !== 'All') {
    if (!WORK_MODES.includes(workMode)) {
      throw new ApiError(400, `Invalid work mode filter: ${workMode}`);
    }
    filter.workMode = workMode;
  }

  if (priority && priority !== 'All') {
    if (!PRIORITIES.includes(priority)) {
      throw new ApiError(400, `Invalid priority filter: ${priority}`);
    }
    filter.priority = priority;
  }

  if (followUpDue === 'true') {
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    filter.followUpDate = { $ne: null, $lte: endOfToday };
    filter.status = filter.status || { $nin: ['Offer', 'Rejected'] };
  }

  if (typeof search === 'string' && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { company: regex },
      { role: regex },
      { location: regex },
      { notes: regex },
    ];
  }

  return filter;
}

export async function listApplications(req, res, next) {
  try {
    const filter = buildFilterQuery(req.query);
    const sortKey = req.query.sort && SORT_MAP[req.query.sort] ? req.query.sort : 'newest';
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
    const skip = (page - 1) * limit;

    const [applications, total] = await Promise.all([
      Application.find(filter).sort(SORT_MAP[sortKey]).skip(skip).limit(limit).lean(),
      Application.countDocuments(filter),
    ]);

    res.json({
      data: applications,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getApplicationStats(_req, res, next) {
  try {
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [facetResult] = await Application.aggregate([
      {
        $facet: {
          statusCounts: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          workModeCounts: [{ $group: { _id: '$workMode', count: { $sum: 1 } } }],
          totalCount: [{ $count: 'count' }],
          dueFollowUps: [
            {
              $match: {
                followUpDate: { $ne: null, $lte: endOfToday },
                status: { $nin: ['Offer', 'Rejected'] },
              },
            },
            { $count: 'count' },
          ],
        },
      },
    ]);

    const byStatus = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0]));
    for (const item of facetResult.statusCounts) {
      if (item._id in byStatus) {
        byStatus[item._id] = item.count;
      }
    }

    const byWorkMode = Object.fromEntries(WORK_MODES.map((m) => [m, 0]));
    for (const item of facetResult.workModeCounts) {
      if (item._id in byWorkMode) {
        byWorkMode[item._id] = item.count;
      }
    }

    const total = facetResult.totalCount[0]?.count ?? 0;
    const dueFollowUps = facetResult.dueFollowUps[0]?.count ?? 0;
    const submittedCount = total - byStatus.Wishlist;
    const interviewOrOffer = byStatus.Interviewing + byStatus.Offer;
    const interviewRate =
      submittedCount > 0 ? Number(((interviewOrOffer / submittedCount) * 100).toFixed(1)) : 0;

    res.json({
      data: {
        total,
        activePipeline: byStatus.Applied + byStatus.Interviewing,
        dueFollowUps,
        interviewRate,
        byStatus,
        byWorkMode,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getApplicationById(req, res, next) {
  try {
    const application = await Application.findById(req.params.id).lean();
    if (!application) {
      throw new ApiError(404, 'Application not found');
    }
    res.json({ data: application });
  } catch (err) {
    next(err);
  }
}

export async function createApplication(req, res, next) {
  try {
    const payload = validateApplicationPayload(req.body, { isUpdate: false });
    const initialStatus = payload.status || 'Applied';

    const application = await Application.create({
      ...payload,
      statusHistory: [
        {
          status: initialStatus,
          changedAt: new Date(),
          note: 'Application created',
        },
      ],
    });

    res.status(201).json({ data: application });
  } catch (err) {
    next(err);
  }
}

export async function updateApplication(req, res, next) {
  try {
    const existing = await Application.findById(req.params.id);
    if (!existing) {
      throw new ApiError(404, 'Application not found');
    }

    const payload = validateApplicationPayload(req.body, { isUpdate: true });

    // Validate cross-field salary bounds against existing record when only one bound is updated
    const effectiveMin =
      payload.salaryMin !== undefined ? payload.salaryMin : existing.salaryMin;
    const effectiveMax =
      payload.salaryMax !== undefined ? payload.salaryMax : existing.salaryMax;

    if (
      effectiveMin !== null &&
      effectiveMin !== undefined &&
      effectiveMax !== null &&
      effectiveMax !== undefined &&
      effectiveMax < effectiveMin
    ) {
      throw new ApiError(400, 'Validation failed. Please check the highlighted fields.', {
        salaryMax: 'Maximum salary must be greater than or equal to minimum salary',
      });
    }

    const previousStatus = existing.status;
    Object.assign(existing, payload);

    if (payload.status && payload.status !== previousStatus) {
      existing.statusHistory.push({
        status: payload.status,
        changedAt: new Date(),
        note: `Moved from ${previousStatus} to ${payload.status}`,
      });
    }

    await existing.save();
    res.json({ data: existing });
  } catch (err) {
    next(err);
  }
}

export async function updateApplicationStatus(req, res, next) {
  try {
    const { status, note } = req.body || {};

    if (!APPLICATION_STATUSES.includes(status)) {
      throw new ApiError(400, `Status must be one of: ${APPLICATION_STATUSES.join(', ')}`);
    }

    const existing = await Application.findById(req.params.id);
    if (!existing) {
      throw new ApiError(404, 'Application not found');
    }

    const previousStatus = existing.status;
    if (previousStatus !== status) {
      existing.status = status;
      existing.statusHistory.push({
        status,
        changedAt: new Date(),
        note:
          typeof note === 'string' && note.trim()
            ? note.trim().slice(0, 300)
            : `Moved from ${previousStatus} to ${status}`,
      });
      await existing.save();
    }

    res.json({ data: existing });
  } catch (err) {
    next(err);
  }
}

export async function deleteApplication(req, res, next) {
  try {
    const deleted = await Application.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      throw new ApiError(404, 'Application not found');
    }
    res.json({
      message: 'Application deleted successfully',
      id: req.params.id,
    });
  } catch (err) {
    next(err);
  }
}
