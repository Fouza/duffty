import { api, qs } from './client.js';

export const fetchPublicSettings = () => api.get('/settings/public');
export const fetchHome = () => api.get('/home');
export const fetchProducts = (query) => api.get(`/products${qs(query)}`);
export const fetchProduct = (slug) => api.get(`/products/${encodeURIComponent(slug)}`);
export const fetchRelated = (slug) => api.get(`/products/${encodeURIComponent(slug)}/related`);
export const fetchReviews = (productId, query) => api.get(`/products/${productId}/reviews${qs(query)}`);
export const postReview = (productId, body) => api.post(`/products/${productId}/reviews`, body);
export const fetchCollections = () => api.get('/collections');
export const fetchCollection = (slug) => api.get(`/collections/${encodeURIComponent(slug)}`);
export const fetchPages = () => api.get('/pages');
export const fetchPage = (slug) => api.get(`/pages/${encodeURIComponent(slug)}`);
export const quoteCart = (body) => api.post('/cart/quote', body);
export const placeOrder = (body) => api.post('/checkout', body);
export const fetchPublicOrder = (id, token) => api.get(`/orders/public/${id}${qs({ token })}`);
export const subscribeNewsletter = (body) => api.post('/newsletter/subscribe', body);
export const confirmNewsletter = (token) => api.post('/newsletter/confirm', { token });
export const sendContact = (body) => api.post('/contact', body);
