import { Calendar, ExternalLink, MapPin, Pencil, Trash2 } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  PRIORITY_META,
  STATUS_META,
} from '../constants/applicationOptions';
import {
  formatDate,
  formatSalaryRange,
  getCompanyAvatar,
  getFollowUpState,
} from '../utils/formatters';

export default function ApplicationBoard({
  applications,
  onSelect,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  return (
    <div className="board-grid" aria-label="Pipeline Board">
      {APPLICATION_STATUSES.map((status) => {
        const items = applications.filter((app) => app.status === status);
        const meta = STATUS_META[status];

        return (
          <div key={status} className="board-column">
            <div className="board-column-header">
              <div className="board-column-title-wrap">
                <span
                  className="stage-dot"
                  style={{ backgroundColor: meta.accent }}
                />
                <span className="board-column-title">{status}</span>
              </div>
              <span
                className="board-column-count"
                style={{ color: meta.color, backgroundColor: meta.bg }}
              >
                {items.length}
              </span>
            </div>

            <div className="board-column-body">
              {items.length === 0 ? (
                <div className="board-empty">
                  <span>No {status.toLowerCase()} roles</span>
                </div>
              ) : (
                items.map((app) => {
                  const followUpState = getFollowUpState(app.followUpDate, app.status);
                  const priorityMeta = PRIORITY_META[app.priority] || PRIORITY_META.Medium;
                  const salary = formatSalaryRange(app.salaryMin, app.salaryMax);
                  const avatar = getCompanyAvatar(app.company);

                  return (
                    <article
                      key={app._id}
                      className="board-card"
                      onClick={() => onSelect(app)}
                    >
                      <div className="board-card-top">
                        <div className="board-card-identity">
                          <span className="company-avatar" style={avatar.style}>
                            {avatar.initial}
                          </span>
                          <div className="board-card-headings">
                            <h3 className="board-card-company">{app.company}</h3>
                            <p className="board-card-role">{app.role}</p>
                          </div>
                        </div>
                        <span
                          className="priority-badge"
                          style={{
                            color: priorityMeta.color,
                            backgroundColor: priorityMeta.bg,
                          }}
                        >
                          {app.priority}
                        </span>
                      </div>

                      <div className="board-card-meta">
                        <span className="meta-pill">{app.workMode}</span>
                        {app.location && (
                          <span className="meta-text">
                            <MapPin size={12} />
                            {app.location}
                          </span>
                        )}
                      </div>

                      {salary !== '—' && <p className="board-card-salary">{salary}</p>}

                      {followUpState !== 'none' && (
                        <div className={`followup-badge followup-${followUpState}`}>
                          <Calendar size={12} />
                          <span>
                            {followUpState === 'overdue'
                              ? `Overdue: ${formatDate(app.followUpDate)}`
                              : followUpState === 'today'
                                ? 'Follow up today'
                                : `Follow up ${formatDate(app.followUpDate)}`}
                          </span>
                        </div>
                      )}

                      <div
                        className="board-card-footer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          className="inline-status-select"
                          value={app.status}
                          onChange={(e) => onStatusChange(app._id, e.target.value)}
                          aria-label={`Change status for ${app.company}`}
                        >
                          {APPLICATION_STATUSES.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>

                        <div className="card-icon-actions">
                          {app.jobUrl && (
                            <a
                              href={app.jobUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="icon-btn"
                              title="Open job posting"
                              aria-label={`Open job posting for ${app.company}`}
                            >
                              <ExternalLink size={14} />
                            </a>
                          )}
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => onEdit(app)}
                            title="Edit"
                            aria-label={`Edit ${app.company}`}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn-danger"
                            onClick={() => onDelete(app)}
                            title="Delete"
                            aria-label={`Delete ${app.company}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
