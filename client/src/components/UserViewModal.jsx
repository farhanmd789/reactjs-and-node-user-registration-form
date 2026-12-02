import { Calendar, Mail, MapPin, Phone, UserCheck, X } from 'lucide-react';
import UserAvatar from './UserAvatar';

function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDateOnly(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function UserViewModal({ user, onClose, onEdit }) {
  if (!user) return null;

  const isActive = user.status === 'Active';

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="view-user-title">
      <div className="modal-card modal-card--lg">
        <div className="modal-header">
          <div className="modal-user-hero">
            <UserAvatar src={user.profilePicture} name={user.fullName} size="lg" />
            <div>
              <h3 id="view-user-title" className="modal-title">
                {user.fullName}
              </h3>
              <p className="modal-subtitle">{user.email}</p>
              <span className={`status-badge ${isActive ? 'status-badge--active' : 'status-badge--inactive'}`}>
                <span className="status-dot" />
                {user.status}
              </span>
            </div>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">
                <Mail size={14} /> Email Address
              </span>
              <span className="detail-value">{user.email}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">
                <Phone size={14} /> Mobile Number
              </span>
              <span className="detail-value">{user.mobile}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">
                <Calendar size={14} /> Date of Birth & Age
              </span>
              <span className="detail-value">
                {formatDateOnly(user.dateOfBirth)} ({user.age} yrs)
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">
                <UserCheck size={14} /> Gender
              </span>
              <span className="detail-value">{user.gender}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">
                <MapPin size={14} /> Location
              </span>
              <span className="detail-value">
                {user.state}, {user.country}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Terms & Conditions</span>
              <span className="detail-value">{user.termsAccepted ? 'Accepted' : 'Not Accepted'}</span>
            </div>
            <div className="detail-item detail-item--full">
              <span className="detail-label">Hobbies / Interests</span>
              <div className="tag-list">
                {(user.hobbies || []).map((hobby) => (
                  <span key={hobby} className="tag-chip">
                    {hobby}
                  </span>
                ))}
              </div>
            </div>
            <div className="detail-item detail-item--full">
              <span className="detail-label">Address</span>
              <span className="detail-value detail-value--pre">{user.address}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Registered On</span>
              <span className="detail-value">{formatDateTime(user.createdAt)}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Last Updated</span>
              <span className="detail-value">{formatDateTime(user.updatedAt)}</span>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onClose();
              onEdit(user);
            }}
          >
            Edit This User
          </button>
        </div>
      </div>
    </div>
  );
}
