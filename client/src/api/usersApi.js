const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
export const SERVER_ORIGIN = import.meta.env.VITE_SERVER_ORIGIN || 'http://localhost:5000';

export function resolveAssetUrl(relativePath) {
  if (!relativePath) return '';
  if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
    return relativePath;
  }
  return `${SERVER_ORIGIN}${relativePath}`;
}

async function parseResponse(response) {
  let data = {};
  try {
    data = await response.json();
  } catch (_e) {
    data = {};
  }

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.fieldErrors = data.errors || {};
    throw error;
  }

  return data;
}

function buildUserFormData(values, profileFile, removeProfilePicture) {
  const formData = new FormData();
  formData.append('fullName', values.fullName.trim());
  formData.append('email', values.email.trim());
  formData.append('mobile', values.mobile.trim());
  formData.append('age', String(values.age).trim());
  formData.append('dateOfBirth', values.dateOfBirth);
  formData.append('gender', values.gender);
  formData.append('country', values.country);
  formData.append('state', values.state);
  formData.append('hobbies', JSON.stringify(values.hobbies || []));
  formData.append('address', values.address.trim());
  formData.append('termsAccepted', String(Boolean(values.termsAccepted)));

  if (values.password) {
    formData.append('password', values.password);
  }
  if (values.confirmPassword) {
    formData.append('confirmPassword', values.confirmPassword);
  }
  if (profileFile) {
    formData.append('profilePicture', profileFile);
  }
  if (removeProfilePicture) {
    formData.append('removeProfilePicture', 'true');
  }

  return formData;
}

export async function fetchUsers({ search = '', status = 'All' } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (status && status !== 'All') params.set('status', status);

  const query = params.toString();
  const url = `${API_BASE_URL}/users${query ? `?${query}` : ''}`;
  const response = await fetch(url);
  return parseResponse(response);
}

export async function fetchUserById(id) {
  const response = await fetch(`${API_BASE_URL}/users/${id}`);
  return parseResponse(response);
}

export async function createUser(values, profileFile) {
  const body = buildUserFormData(values, profileFile, false);
  const response = await fetch(`${API_BASE_URL}/users`, {
    method: 'POST',
    body,
  });
  return parseResponse(response);
}

export async function updateUser(id, values, profileFile, removeProfilePicture = false) {
  const body = buildUserFormData(values, profileFile, removeProfilePicture);
  const response = await fetch(`${API_BASE_URL}/users/${id}`, {
    method: 'PUT',
    body,
  });
  return parseResponse(response);
}

export async function toggleUserStatus(id, status) {
  const response = await fetch(`${API_BASE_URL}/users/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(status ? { status } : {}),
  });
  return parseResponse(response);
}

export async function deleteUser(id) {
  const response = await fetch(`${API_BASE_URL}/users/${id}`, {
    method: 'DELETE',
  });
  return parseResponse(response);
}
