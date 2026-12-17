// One function per back-office call
import { api, qs } from './client.js';

export const login = (b) => api.post('/admin/auth/login', b);
export const forgotPassword = (b) => api.post('/admin/auth/forgot', b);
export const resetPassword = (b) => api.post('/admin/auth/reset', b);
export const fetchMe = () => api.get('/admin/auth/me');
export const updateMe = (b) => api.put('/admin/auth/me', b);

export const fetchDashboard = (days) => api.get(`/admin/dashboard${qs({ days })}`);

export const fetchProducts = (q) => api.get(`/admin/products${qs(q)}`);
export const fetchProduct = (id) => api.get(`/admin/products/${id}`);
export const createProduct = (b) => api.post('/admin/products', b);
export const saveProduct = (id, b) => api.put(`/admin/products/${id}`, b);
export const deleteProduct = (id) => api.del(`/admin/products/${id}`);
export const duplicateProduct = (id) => api.post(`/admin/products/${id}/duplicate`);
export const patchVariant = (id, variantId, b) => api.patch(`/admin/products/${id}/variants/${variantId}`, b);
export const bulkProductStatus = (ids, status) => api.patch('/admin/products/bulk/status', { ids, status });
export const exportProducts = () => api.download('/admin/products/export.csv', 'duffty-products.csv');

export const fetchCollections = () => api.get('/admin/collections');
export const createCollection = (b) => api.post('/admin/collections', b);
export const saveCollection = (id, b) => api.put(`/admin/collections/${id}`, b);
export const deleteCollection = (id) => api.del(`/admin/collections/${id}`);

export const fetchOrders = (q) => api.get(`/admin/orders${qs(q)}`);
export const fetchOrder = (id) => api.get(`/admin/orders/${id}`);
export const fetchCarriers = () => api.get('/admin/orders/carriers');
export const setOrderStatus = (id, b) => api.patch(`/admin/orders/${id}/status`, b);
export const refundOrder = (id, b) => api.post(`/admin/orders/${id}/refund`, b);
export const saveOrderNote = (id, internalNote) => api.patch(`/admin/orders/${id}/note`, { internalNote });
export const saveOrderAddress = (id, shippingAddress) => api.patch(`/admin/orders/${id}/address`, { shippingAddress });
export const resendOrderEmail = (id, type) => api.post(`/admin/orders/${id}/resend`, { type });
export const exportOrders = (q) => api.download(`/admin/orders/export.csv${qs(q)}`, 'duffty-orders.csv');

export const fetchCustomers = (q) => api.get(`/admin/customers${qs(q)}`);
export const fetchCustomer = (id) => api.get(`/admin/customers/${id}`);
export const saveCustomer = (id, b) => api.patch(`/admin/customers/${id}`, b);
export const exportCustomers = () => api.download('/admin/customers/export.csv', 'duffty-customers.csv');

export const fetchReviews = (q) => api.get(`/admin/reviews${qs(q)}`);
export const createReview = (b) => api.post('/admin/reviews', b);
export const saveReview = (id, b) => api.patch(`/admin/reviews/${id}`, b);
export const deleteReview = (id) => api.del(`/admin/reviews/${id}`);

export const fetchCoupons = () => api.get('/admin/coupons');
export const createCoupon = (b) => api.post('/admin/coupons', b);
export const saveCoupon = (id, b) => api.put(`/admin/coupons/${id}`, b);
export const deleteCoupon = (id) => api.del(`/admin/coupons/${id}`);

export const fetchPages = () => api.get('/admin/pages');
export const fetchPage = (id) => api.get(`/admin/pages/${id}`);
export const createPage = (b) => api.post('/admin/pages', b);
export const savePage = (id, b) => api.put(`/admin/pages/${id}`, b);
export const deletePage = (id) => api.del(`/admin/pages/${id}`);

export const fetchSubscribers = (q) => api.get(`/admin/subscribers${qs(q)}`);
export const deleteSubscriber = (id) => api.del(`/admin/subscribers/${id}`);
export const exportSubscribers = () => api.download('/admin/subscribers/export.csv', 'duffty-newsletter.csv');

export const fetchMessages = (q) => api.get(`/admin/messages${qs(q)}`);
export const saveMessage = (id, b) => api.patch(`/admin/messages/${id}`, b);
export const deleteMessage = (id) => api.del(`/admin/messages/${id}`);

export const fetchSettings = () => api.get('/admin/settings');
export const saveSettings = (b) => api.put('/admin/settings', b);
export const sendTestEmail = (to) => api.post('/admin/settings/test-email', { to });

export const fetchMedia = () => api.get('/admin/media');
export const uploadMedia = (files) => { const f = new FormData(); [...files].forEach((x) => f.append('files', x)); return api.upload('/admin/media', f); };
export const deleteMedia = (id) => api.del(`/admin/media/${id}`);

export const fetchUsers = () => api.get('/admin/users');
export const createUser = (b) => api.post('/admin/users', b);
export const saveUser = (id, b) => api.put(`/admin/users/${id}`, b);
export const deleteUser = (id) => api.del(`/admin/users/${id}`);
