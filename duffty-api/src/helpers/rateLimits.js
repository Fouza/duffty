import rateLimit from 'express-rate-limit';
const make = (max, minutes = 15) => rateLimit({ windowMs: minutes * 60 * 1000, max, standardHeaders: true, legacyHeaders: false, skip: () => process.env.NODE_ENV === 'test', message: { status: 429, errorMessage: 'too_many_requests' } });
export const loginLimit = make(20);
export const formLimit = make(10);
export const checkoutLimit = make(30);
