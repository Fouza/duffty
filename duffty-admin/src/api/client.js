// fetch wrapper: base URL + staff token, throws on non-2xx (blueprint 5.2 to-be)
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '');
export const SHOP_URL = (import.meta.env.VITE_SHOP_URL || 'http://localhost:5173').replace(/\/$/, '');
const KEY = 'duffty_staff_token';
export const getToken = () => localStorage.getItem(KEY);
export const setToken = (t) => (t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY));

export class ApiError extends Error { constructor(status, body) { super(body?.errorMessage || `HTTP ${status}`); this.status = status; this.body = body; } }

async function request(method, url, body, { raw } = {}) {
  const headers = {};
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_URL}/api${url}`, { method, headers, body: body === undefined ? undefined : isForm ? body : JSON.stringify(body) });
  if (res.status === 401 && token) { setToken(null); window.location.href = '/login'; }
  if (raw) { if (!res.ok) throw new ApiError(res.status); return res; }
  const data = res.headers.get('content-type')?.includes('json') ? await res.json() : await res.text();
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

export const api = {
  get: (u) => request('GET', u), post: (u, b = {}) => request('POST', u, b), put: (u, b = {}) => request('PUT', u, b),
  patch: (u, b = {}) => request('PATCH', u, b), del: (u) => request('DELETE', u), upload: (u, form) => request('POST', u, form),
  // Downloads a CSV export with the auth header
  download: async (u, filename) => {
    const res = await request('GET', u, undefined, { raw: true });
    const a = document.createElement('a'); a.href = URL.createObjectURL(await res.blob()); a.download = filename; a.click(); URL.revokeObjectURL(a.href);
  },
};
export const qs = (o = {}) => { const s = new URLSearchParams(Object.entries(o).filter(([, v]) => v !== undefined && v !== '' && v !== null)).toString(); return s ? `?${s}` : ''; };
