const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('chatsaas_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ─── Auth ──────────────────────────────────────────────────────────────────────
export const auth = {
  login: (email, password) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

  register: (name, email, password, company) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password, company }) }),

  me: () => request('/api/auth/me'),

  updateProfile: (data) =>
    request('/api/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),

  changePassword: (currentPassword, newPassword) =>
    request('/api/auth/change-password', { method: 'PUT', body: JSON.stringify({ currentPassword, newPassword }) }),

  logout: () => {
    localStorage.removeItem('chatsaas_token');
    localStorage.removeItem('chatsaas_user');
    window.location.href = '/login';
  },
};

// ─── Chatbots ──────────────────────────────────────────────────────────────────
export const chatbots = {
  list: () => request('/api/chatbots'),

  get: (id) => request(`/api/chatbots/${id}`),

  create: (data) =>
    request('/api/chatbots', { method: 'POST', body: JSON.stringify(data) }),

  update: (id, data) =>
    request(`/api/chatbots/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  delete: (id) =>
    request(`/api/chatbots/${id}`, { method: 'DELETE' }),

  getEmbedCode: (id) => request(`/api/chatbots/${id}/embed`),

  addTraining: (id, question, answer) =>
    request(`/api/chatbots/${id}/train`, { method: 'POST', body: JSON.stringify({ question, answer }) }),

  bulkTrain: (id, entries) =>
    request(`/api/chatbots/${id}/train/bulk`, { method: 'POST', body: JSON.stringify({ entries }) }),

  removeTraining: (id, entryId) =>
    request(`/api/chatbots/${id}/train/${entryId}`, { method: 'DELETE' }),
};

// ─── Chat ──────────────────────────────────────────────────────────────────────
export const chat = {
  sendMessage: (botId, message, sessionId) =>
    request(`/api/chat/${botId}/message`, {
      method: 'POST',
      body: JSON.stringify({ message, sessionId }),
    }),

  getConfig: (botId) => request(`/api/chat/${botId}/config`),

  submitFeedback: (messageId, feedback) =>
    request(`/api/chat/${messageId}/feedback`, {
      method: 'POST',
      body: JSON.stringify({ feedback }),
    }),
};

// ─── Analytics ────────────────────────────────────────────────────────────────
export const analytics = {
  get: (botId, range = '7d') => request(`/api/analytics/${botId}?range=${range}`),

  getMessages: (botId, page = 1) =>
    request(`/api/analytics/${botId}/messages?page=${page}&limit=20`),

  overview: () => request('/api/analytics/overview/summary'),
};

// ─── Admin ─────────────────────────────────────────────────────────────────────
export const admin = {
  stats: () => request('/api/admin/stats'),
  users: () => request('/api/admin/users'),
  toggleUser: (id) => request(`/api/admin/users/${id}/toggle`, { method: 'PUT' }),
};
