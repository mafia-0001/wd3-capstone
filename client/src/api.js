const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function api(path, options = {}) {
  const token = localStorage.getItem('moneymaker_token');
  const headers = { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    body: options.body && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body,
  });
  const result = await response.json().catch(() => ({ success: false, message: 'Unexpected server response.' }));
  if (!response.ok || result.success === false) throw new Error(result.message || 'Request failed.');
  return result;
}

export const API_BASE = API_URL;
