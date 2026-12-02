import { useCallback, useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import {
  createUser,
  deleteUser,
  fetchUsers,
  toggleUserStatus,
  updateUser,
} from './api/usersApi';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import ToastBanner from './components/ToastBanner';
import UserGrid from './components/UserGrid';
import UserRegistrationForm from './components/UserRegistrationForm';
import UserViewModal from './components/UserViewModal';

export default function App() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [editingUser, setEditingUser] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [serverFieldErrors, setServerFieldErrors] = useState({});
  const [toast, setToast] = useState(null);

  const formRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((type, message) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ type, message });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 5000);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchUsers({
        search: debouncedSearch,
        status: statusFilter,
      });
      setUsers(data.users || []);
      setStats(data.stats || { total: 0, active: 0, inactive: 0 });
    } catch (err) {
      showToast('error', err.message || 'Failed to load users from server.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, showToast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  async function handleFormSubmit(values, profileFile, removeProfilePicture) {
    setIsSubmitting(true);
    setServerFieldErrors({});

    try {
      if (editingUser) {
        const result = await updateUser(
          editingUser._id,
          values,
          profileFile,
          removeProfilePicture
        );
        showToast('success', result.message || 'User updated successfully.');
        setEditingUser(null);
      } else {
        const result = await createUser(values, profileFile);
        showToast('success', result.message || 'User registered successfully.');
      }

      await loadUsers();
      return true;
    } catch (err) {
      if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
        setServerFieldErrors(err.fieldErrors);
      }
      showToast('error', err.message || 'Could not save user details.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleStartEdit(user) {
    setEditingUser(user);
    setServerFieldErrors({});
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleCancelEdit() {
    setEditingUser(null);
    setServerFieldErrors({});
  }

  async function handleToggleStatus(user) {
    setTogglingId(user._id);
    try {
      const nextStatus = user.status === 'Active' ? 'Inactive' : 'Active';
      const result = await toggleUserStatus(user._id, nextStatus);
      showToast('success', result.message || `User status changed to ${nextStatus}.`);
      await loadUsers();

      if (editingUser && editingUser._id === user._id) {
        setEditingUser(result.user);
      }
    } catch (err) {
      showToast('error', err.message || 'Failed to update user status.');
    } finally {
      setTogglingId(null);
    }
  }

  async function handleConfirmDelete(user) {
    setIsDeleting(true);
    try {
      const result = await deleteUser(user._id);
      showToast('success', result.message || 'User deleted successfully.');
      setDeletingUser(null);
      if (editingUser && editingUser._id === user._id) {
        setEditingUser(null);
      }
      await loadUsers();
    } catch (err) {
      showToast('error', err.message || 'Failed to delete user.');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="container top-header__inner">
          <div className="brand">
            <div className="brand-icon">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h1 className="brand-title">User Registration Management System</h1>
              <p className="brand-subtitle">
                Full-Stack React, Express &amp; MongoDB Directory with Validation &amp; Status Controls
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container main-content">
        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <div ref={formRef}>
          <UserRegistrationForm
            editingUser={editingUser}
            isSubmitting={isSubmitting}
            serverFieldErrors={serverFieldErrors}
            onSubmit={handleFormSubmit}
            onCancelEdit={handleCancelEdit}
          />
        </div>

        <UserGrid
          users={users}
          stats={stats}
          loading={loading}
          searchQuery={searchQuery}
          statusFilter={statusFilter}
          togglingId={togglingId}
          onSearchChange={setSearchQuery}
          onStatusFilterChange={setStatusFilter}
          onView={(user) => setViewingUser(user)}
          onEdit={handleStartEdit}
          onDeleteRequest={(user) => setDeletingUser(user)}
          onToggleStatus={handleToggleStatus}
        />
      </main>

      <UserViewModal
        user={viewingUser}
        onClose={() => setViewingUser(null)}
        onEdit={handleStartEdit}
      />

      <ConfirmDeleteModal
        user={deletingUser}
        isDeleting={isDeleting}
        onCancel={() => setDeletingUser(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
