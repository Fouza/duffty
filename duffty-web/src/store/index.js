import { configureStore } from '@reduxjs/toolkit';
import settings from './settingsSlice.js';
import cart, { persistCart } from './cartSlice.js';
import auth from './authSlice.js';
import wishlist, { persistWishlist } from './wishlistSlice.js';
import ui from './uiSlice.js';

export const store = configureStore({ reducer: { settings, cart, auth, wishlist, ui } });
store.subscribe(() => { const s = store.getState(); persistCart(s); persistWishlist(s); });
