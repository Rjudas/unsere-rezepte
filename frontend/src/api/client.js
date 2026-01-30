import axios from 'axios';

// Create axios instance with base URL
// In development, we might need to point to localhost/api if not proxied
// But for production build, relative path '/api' works if served from same domain
// For local dev with vite proxy, we can use '/api'
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost/rezepte/api',
  headers: {
    'Content-Type': 'application/json',
    // 'X-API-Key': import.meta.env.VITE_API_KEY // Add if we implement auth
  },
});

export default api;
