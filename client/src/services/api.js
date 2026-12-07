const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('pw_token');
  const headers = { ...(options.headers || {}) };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.quota = data.quota;
    throw error;
  }
  return data;
}

export const api = {
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),

  generate: (formData) =>
    request('/generate', { method: 'POST', body: formData }),
  regenerateField: (payload) =>
    request('/generate/regenerate', { method: 'POST', body: JSON.stringify(payload) }),

  bulkGenerate: (formData) =>
    request('/bulk', { method: 'POST', body: formData }),

  getHistory: (params = {}) => {
    const query = new URLSearchParams();
    if (params.q) query.set('q', params.q);
    if (params.tone) query.set('tone', params.tone);
    if (params.language) query.set('language', params.language);
    if (params.page) query.set('page', params.page);
    const qs = query.toString();
    return request(`/history${qs ? `?${qs}` : ''}`);
  },
  deleteHistory: (id) =>
    request(`/history/${id}`, { method: 'DELETE' }),
};
