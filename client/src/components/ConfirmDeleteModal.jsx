import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDeleteModal({ user, isDeleting, onCancel, onConfirm }) {
  if (!user) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
      <div className="modal-card modal-card--sm">
        <div className="modal-header">
          <div className="delete-header-title">
            <span className="danger-icon-circle">
              <AlertTriangle size={20} />
            </span>
            <h3 id="delete-modal-title" className="modal-title">
              Delete User Account
            </h3>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Close confirmation dialog"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <p className="confirm-text">
            Are you sure you want to permanently delete <strong>{user.fullName}</strong> (
            <code>{user.email}</code>)? This action cannot be undone.
          </p>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onConfirm(user)}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Yes, Delete User'}
          </button>
        </div>
      </div>
    </div>
  );
}
