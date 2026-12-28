const API_URL = '/api';

const getToken = () => localStorage.getItem('token');

export const api = {
  async request(path: string, options: RequestInit = {}) {
    const token = getToken();
    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }
    return res.json();
  },
  get(path: string) {
    return this.request(path);
  },
  post(path: string, body: unknown) {
    return this.request(path, { method: 'POST', body: JSON.stringify(body) });
  },
};
