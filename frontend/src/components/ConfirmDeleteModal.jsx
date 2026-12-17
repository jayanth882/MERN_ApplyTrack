import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDeleteModal({
  application,
  onCancel,
  onConfirm,
  isDeleting,
}) {
  if (!application) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel} role="dialog" aria-modal="true">
      <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="delete-title-wrap">
            <span className="delete-icon">
              <AlertTriangle size={18} />
            </span>
            <h2>Delete Application</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onCancel} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p className="delete-copy">
            Are you sure you want to delete your application for{' '}
            <strong>{application.role}</strong> at <strong>{application.company}</strong>? This
            action cannot be undone.
          </p>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete Application'}
          </button>
        </div>
      </div>
    </div>
  );
}
