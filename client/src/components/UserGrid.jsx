import { Edit3, Eye, Power, Search, Trash2, Users } from 'lucide-react';
import UserAvatar from './UserAvatar';

function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function UserGrid({
  users,
  stats,
  loading,
  searchQuery,
  statusFilter,
  togglingId,
  onSearchChange,
  onStatusFilterChange,
  onView,
  onEdit,
  onDeleteRequest,
  onToggleStatus,
}) {
  return (
    <section className="card grid-card" aria-labelledby="user-grid-heading">
      <div className="card-header grid-header">
        <div>
          <h2 id="user-grid-heading" className="card-title">
            Registered Users
          </h2>
          <p className="card-subtitle">
            Manage registered accounts, inspect details, update records, or toggle account status.
          </p>
        </div>

        <div className="stats-row">
          <div className="stat-chip">
            <span className="stat-chip__label">Total</span>
            <strong className="stat-chip__value">{stats.total}</strong>
          </div>
          <div className="stat-chip stat-chip--active">
            <span className="stat-chip__label">Active</span>
            <strong className="stat-chip__value">{stats.active}</strong>
          </div>
          <div className="stat-chip stat-chip--inactive">
            <span className="stat-chip__label">Inactive</span>
            <strong className="stat-chip__value">{stats.inactive}</strong>
          </div>
        </div>
      </div>

      {/* Search and Status Filter */}
      <div className="toolbar">
        <div className="search-box">
          <Search size={16} className="search-box__icon" />
          <input
            type="search"
            className="search-box__input"
            placeholder="Search by full name or email address..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search users by name or email"
          />
        </div>

        <div className="filter-group" role="group" aria-label="Filter users by account status">
          {['All', 'Active', 'Inactive'].map((status) => (
            <button
              key={status}
              type="button"
              className={`filter-btn ${statusFilter === status ? 'is-active' : ''}`}
              onClick={() => onStatusFilterChange(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Table */}
      <div className="table-wrapper">
        {loading ? (
          <div className="empty-state">
            <div className="spinner" aria-hidden="true" />
            <p>Loading registered users...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <Users size={36} className="empty-state__icon" />
            <h3>No users found</h3>
            <p>
              {searchQuery || statusFilter !== 'All'
                ? 'Try adjusting your search query or status filter.'
                : 'Register your first user using the form above.'}
            </p>
          </div>
        ) : (
          <table className="users-table">
            <thead>
              <tr>
                <th>Profile</th>
                <th>Full Name</th>
                <th>Email Address</th>
                <th>Mobile Number</th>
                <th>Gender</th>
                <th>Age</th>
                <th>Country</th>
                <th>Registration Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isActive = user.status === 'Active';
                const isToggling = togglingId === user._id;

                return (
                  <tr key={user._id}>
                    <td>
                      <UserAvatar src={user.profilePicture} name={user.fullName} size="sm" />
                    </td>
                    <td>
                      <div className="cell-primary">{user.fullName}</div>
                    </td>
                    <td>
                      <div className="cell-email">{user.email}</div>
                    </td>
                    <td>{user.mobile}</td>
                    <td>{user.gender}</td>
                    <td>{user.age}</td>
                    <td>
                      <div>{user.country}</div>
                      <div className="cell-sub">{user.state}</div>
                    </td>
                    <td>{formatDate(user.createdAt)}</td>
                    <td>
                      <span className={`status-badge ${isActive ? 'status-badge--active' : 'status-badge--inactive'}`}>
                        <span className="status-dot" />
                        {user.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          type="button"
                          className="action-btn action-btn--view"
                          onClick={() => onView(user)}
                          title="View Details"
                        >
                          <Eye size={14} />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          className="action-btn action-btn--edit"
                          onClick={() => onEdit(user)}
                          title="Edit User"
                        >
                          <Edit3 size={14} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className={`action-btn ${isActive ? 'action-btn--deactivate' : 'action-btn--activate'}`}
                          onClick={() => onToggleStatus(user)}
                          disabled={isToggling}
                          title={isActive ? 'Deactivate User' : 'Activate User'}
                        >
                          <Power size={14} />
                          <span>{isToggling ? '...' : isActive ? 'Deactivate' : 'Activate'}</span>
                        </button>
                        <button
                          type="button"
                          className="action-btn action-btn--delete"
                          onClick={() => onDeleteRequest(user)}
                          title="Delete User"
                        >
                          <Trash2 size={14} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
