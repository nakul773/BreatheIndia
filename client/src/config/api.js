// Centralized API configuration
// In development the Vite proxy forwards /api/* to the local backend,
// so API_BASE is empty.  In production (Vercel), set the env var
// VITE_API_BASE_URL to point at the deployed Render backend.

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export default API_BASE;
