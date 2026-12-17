import { ExternalLink, Eye, Pencil, Trash2 } from 'lucide-react';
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

export default function ApplicationTable({
  applications,
  onSelect,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  return (
    <div className="table-card">
      <div className="table-scroll">
        <table className="app-table">
          <thead>
            <tr>
              <th>Company &amp; Role</th>
              <th>Status</th>
              <th>Mode</th>
              <th>Priority</th>
              <th>Compensation</th>
              <th>Applied</th>
              <th>Follow-up</th>
              <th className="th-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => {
              const statusMeta = STATUS_META[app.status] || STATUS_META.Applied;
              const priorityMeta = PRIORITY_META[app.priority] || PRIORITY_META.Medium;
              const followUpState = getFollowUpState(app.followUpDate, app.status);
              const avatar = getCompanyAvatar(app.company);

              return (
                <tr key={app._id} onClick={() => onSelect(app)} className="table-row-clickable">
                  <td>
                    <div className="table-identity">
                      <span className="company-avatar" style={avatar.style}>
                        {avatar.initial}
                      </span>
                      <div>
                        <div className="table-company">{app.company}</div>
                        <div className="table-role">
                          {app.role}
                          {app.location ? ` · ${app.location}` : ''}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td onClick={(e) => e.stopPropagation()}>
                    <select
                      className="table-status-select"
                      value={app.status}
                      onChange={(e) => onStatusChange(app._id, e.target.value)}
                      style={{
                        color: statusMeta.color,
                        backgroundColor: statusMeta.bg,
                        borderColor: statusMeta.border,
                      }}
                      aria-label={`Change status for ${app.company}`}
                    >
                      {APPLICATION_STATUSES.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <span className="meta-pill">{app.workMode}</span>
                  </td>

                  <td>
                    <span
                      className="priority-badge"
                      style={{
                        color: priorityMeta.color,
                        backgroundColor: priorityMeta.bg,
                      }}
                    >
                      {app.priority}
                    </span>
                  </td>

                  <td className="salary-cell">{formatSalaryRange(app.salaryMin, app.salaryMax)}</td>
                  <td>{formatDate(app.appliedDate)}</td>

                  <td>
                    {followUpState === 'none' ? (
                      <span className="muted">{formatDate(app.followUpDate)}</span>
                    ) : (
                      <span className={`followup-badge followup-${followUpState}`}>
                        {followUpState === 'overdue'
                          ? `Overdue (${formatDate(app.followUpDate)})`
                          : followUpState === 'today'
                            ? 'Today'
                            : formatDate(app.followUpDate)}
                      </span>
                    )}
                  </td>

                  <td className="td-actions" onClick={(e) => e.stopPropagation()}>
                    <div className="card-icon-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => onSelect(app)}
                        title="View details"
                        aria-label={`View ${app.company}`}
                      >
                        <Eye size={15} />
                      </button>
                      {app.jobUrl && (
                        <a
                          href={app.jobUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="icon-btn"
                          title="Open job link"
                          aria-label={`Open job posting for ${app.company}`}
                        >
                          <ExternalLink size={15} />
                        </a>
                      )}
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => onEdit(app)}
                        title="Edit"
                        aria-label={`Edit ${app.company}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger"
                        onClick={() => onDelete(app)}
                        title="Delete"
                        aria-label={`Delete ${app.company}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
