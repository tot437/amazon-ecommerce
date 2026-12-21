import axios from 'axios';

const rawBaseUrl = import.meta.env.VITE_API_URL || '';
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export const api = axios.create({
  baseURL: API_BASE_URL,
});

api.get('/api/cart-items', { params: { expand: 'product' } });

fetch("https://YOUR-BACKEND-DOMAIN/api/cart-items?expand=product")
  .then((r) => ({ status: r.status, ok: r.ok }))
  .then(console.log)
  .catch(console.error);
