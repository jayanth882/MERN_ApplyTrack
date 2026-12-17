const API_BASE = import.meta.env?.VITE_API_URL || '/api';

export class ApiRequestError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.details = details;
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    throw new ApiRequestError(
      body?.error || `Request failed with status ${response.status}`,
      response.status,
      body?.details || null
    );
  }

  return body;
}

export async function fetchApplications(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All' && value !== false) {
      searchParams.set(key, String(value));
    }
  });
  const query = searchParams.toString();
  return request(`/applications${query ? `?${query}` : ''}`);
}

export async function fetchApplicationStats() {
  return request('/applications/stats');
}

export async function createApplication(payload) {
  return request('/applications', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateApplication(id, payload) {
  return request(`/applications/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function updateApplicationStatus(id, status, note = '') {
  return request(`/applications/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, note }),
  });
}

export async function deleteApplication(id) {
  return request(`/applications/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchHealth() {
  return request('/health');
}
