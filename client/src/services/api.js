import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 15000 });

// Attach the DEMO identity headers to every request (not real authentication)
api.interceptors.request.use((config) => {
  try {
    const u = JSON.parse(localStorage.getItem('foodbridge_demo_user'));
    if (u) {
      config.headers['x-demo-user-id'] = u.id;
      config.headers['x-demo-user-name'] = encodeURIComponent(u.name);
      config.headers['x-demo-role'] = u.role;
    }
  } catch { /* ignore */ }
  return config;
});

// Turn every failure into an Error with a readable message
api.interceptors.response.use(
  (res) => res,
  (err) => {
    let message = err.response?.data?.message;
    if (!message) {
      message = err.code === 'ECONNABORTED'
        ? 'The server took too long to respond. Please try again.'
        : err.request
        ? 'Cannot reach the server. Check that the backend is running.'
        : err.message;
    }
    const e = new Error(message);
    e.status = err.response?.status;
    e.errors = err.response?.data?.errors;
    return Promise.reject(e);
  }
);

const data = (promise) => promise.then((r) => r.data.data);

export const donationApi = {
  list: (params) => data(api.get('/donations', { params })),
  mine: (params) => data(api.get('/donations/mine', { params })),
  get: (id) => data(api.get(`/donations/${id}`)),
  create: (body) => data(api.post('/donations', body)),
  update: (id, body) => data(api.put(`/donations/${id}`, body)),
  remove: (id) => data(api.delete(`/donations/${id}`)),
};

export const requestApi = {
  create: (donationId, body) => data(api.post(`/donations/${donationId}/requests`, body)),
  mine: () => data(api.get('/requests/mine')),
  incoming: (params) => data(api.get('/requests/incoming', { params })),
  all: () => data(api.get('/requests')),
  accept: (id) => data(api.patch(`/requests/${id}/accept`)),
  reject: (id) => data(api.patch(`/requests/${id}/reject`)),
  cancel: (id) => data(api.patch(`/requests/${id}/cancel`)),
  confirm: (id) => data(api.patch(`/requests/${id}/confirm`)),
};

export const statsApi = {
  donor: () => data(api.get('/stats/donor')),
  admin: () => data(api.get('/stats/admin')),
};
