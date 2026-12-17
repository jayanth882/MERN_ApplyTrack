import { useEffect, useState } from 'react';
import { Calendar, ExternalLink, Mail, MapPin, Pencil, Trash2, User, X } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  PRIORITY_META,
  STATUS_META,
} from '../constants/applicationOptions';
import { formatDate, formatSalaryRange, getFollowUpState } from '../utils/formatters';

export default function ApplicationDetailModal({
  application,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  const [nextStatus, setNextStatus] = useState(application?.status || 'Applied');
  const [statusNote, setStatusNote] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (application) {
      setNextStatus(application.status);
      setStatusNote('');
    }
  }, [application]);

  useEffect(() => {
    if (!application) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [application, onClose]);

  if (!application) return null;

  const statusMeta = STATUS_META[application.status] || STATUS_META.Applied;
  const priorityMeta = PRIORITY_META[application.priority] || PRIORITY_META.Medium;
  const followUpState = getFollowUpState(application.followUpDate, application.status);
  const timeline = [...(application.statusHistory || [])].reverse();

  const handleTransition = async (e) => {
    e.preventDefault();
    if (nextStatus === application.status && !statusNote.trim()) return;
    setIsUpdating(true);
    try {
      await onStatusChange(application._id, nextStatus, statusNote.trim());
      setStatusNote('');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="detail-badges">
              <span
                className="status-badge"
                style={{
                  color: statusMeta.color,
                  backgroundColor: statusMeta.bg,
                  borderColor: statusMeta.border,
                }}
              >
                {application.status}
              </span>
              <span
                className="priority-badge"
                style={{
                  color: priorityMeta.color,
                  backgroundColor: priorityMeta.bg,
                }}
              >
                {application.priority} Priority
              </span>
              <span className="meta-pill">{application.workMode}</span>
            </div>
            <h2 className="detail-title">{application.company}</h2>
            <p className="modal-subtitle">{application.role}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close details">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body detail-body">
          <div className="detail-info-grid">
            <div className="detail-info-item">
              <span className="detail-label">Location</span>
              <span className="detail-value">
                <MapPin size={14} /> {application.location || 'Not specified'}
              </span>
            </div>

            <div className="detail-info-item">
              <span className="detail-label">Compensation</span>
              <span className="detail-value">
                {formatSalaryRange(application.salaryMin, application.salaryMax)}
              </span>
            </div>

            <div className="detail-info-item">
              <span className="detail-label">Applied Date</span>
              <span className="detail-value">
                <Calendar size={14} /> {formatDate(application.appliedDate)}
              </span>
            </div>

            <div className="detail-info-item">
              <span className="detail-label">Follow-Up Date</span>
              <span className="detail-value">
                {followUpState !== 'none' ? (
                  <span className={`followup-badge followup-${followUpState}`}>
                    {formatDate(application.followUpDate)}
                  </span>
                ) : (
                  formatDate(application.followUpDate)
                )}
              </span>
            </div>

            {(application.contactName || application.contactEmail) && (
              <div className="detail-info-item detail-info-full">
                <span className="detail-label">Recruiter / Contact</span>
                <span className="detail-value detail-contact">
                  {application.contactName && (
                    <span>
                      <User size={14} /> {application.contactName}
                    </span>
                  )}
                  {application.contactEmail && (
                    <a href={`mailto:${application.contactEmail}`}>
                      <Mail size={14} /> {application.contactEmail}
                    </a>
                  )}
                </span>
              </div>
            )}

            {application.jobUrl && (
              <div className="detail-info-item detail-info-full">
                <span className="detail-label">Job Posting</span>
                <a
                  href={application.jobUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="detail-link"
                >
                  <ExternalLink size={14} /> {application.jobUrl}
                </a>
              </div>
            )}
          </div>

          {application.notes && (
            <div className="detail-section">
              <h3>Notes</h3>
              <p className="detail-notes">{application.notes}</p>
            </div>
          )}

          <div className="detail-section">
            <h3>Update Stage</h3>
            <form className="stage-form" onSubmit={handleTransition}>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
                aria-label="New stage"
              >
                {APPLICATION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder="Optional stage note (e.g., Passed technical screen)"
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isUpdating || nextStatus === application.status}
              >
                {isUpdating ? 'Updating...' : 'Move Stage'}
              </button>
            </form>
          </div>

          <div className="detail-section">
            <h3>Stage Timeline</h3>
            {timeline.length === 0 ? (
              <p className="muted">No stage transitions logged yet.</p>
            ) : (
              <ul className="timeline-list">
                {timeline.map((entry, idx) => {
                  const entryMeta = STATUS_META[entry.status] || STATUS_META.Applied;
                  return (
                    <li key={`${entry.status}-${idx}`} className="timeline-item">
                      <span
                        className="timeline-dot"
                        style={{ backgroundColor: entryMeta.accent }}
                      />
                      <div>
                        <div className="timeline-header">
                          <strong>{entry.status}</strong>
                          <span className="timeline-date">{formatDate(entry.changedAt)}</span>
                        </div>
                        {entry.note && <p className="timeline-note">{entry.note}</p>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <div className="modal-footer modal-footer-between">
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onDelete(application)}
          >
            <Trash2 size={15} />
            <span>Delete</span>
          </button>
          <div className="modal-footer-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onEdit(application)}
            >
              <Pencil size={15} />
              <span>Edit Details</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
