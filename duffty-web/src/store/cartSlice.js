// Cart lives in the browser (localStorage). Prices are always re-computed by the API (/cart/quote).
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { quoteCart } from '@api/shop.js';

const KEY = 'duffty_cart_v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { items: [], couponCode: '' }; } catch { return { items: [], couponCode: '' }; } };

export const refreshQuote = createAsyncThunk('cart/quote', async ({ country } = {}, { getState }) => {
  const { items, couponCode, country: c } = getState().cart;
  return quoteCart({ items: items.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })), couponCode, country: country || c });
});

const saved = load();
const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: saved.items, couponCode: saved.couponCode || '', country: 'DE', quote: null, quoting: false, drawerOpen: false },
  reducers: {
    addItem(s, { payload }) {
      // payload: { productId, variantId, quantity, name, slug, sizeMl, price, image }
      const found = s.items.find((i) => i.variantId === payload.variantId);
      if (found) found.quantity = Math.min(20, found.quantity + (payload.quantity || 1));
      else s.items.push({ ...payload, quantity: payload.quantity || 1 });
      s.drawerOpen = true;
    },
    setQuantity(s, { payload: { variantId, quantity } }) {
      const it = s.items.find((i) => i.variantId === variantId);
      if (it) it.quantity = Math.max(1, Math.min(20, quantity));
    },
    removeItem(s, { payload: variantId }) { s.items = s.items.filter((i) => i.variantId !== variantId); },
    clearCart(s) { s.items = []; s.couponCode = ''; s.quote = null; },
    setCoupon(s, { payload }) { s.couponCode = (payload || '').toUpperCase().trim(); },
    setCountry(s, { payload }) { s.country = payload; },
    openDrawer(s) { s.drawerOpen = true; },
    closeDrawer(s) { s.drawerOpen = false; },
  },
  extraReducers: (b) => b
    .addCase(refreshQuote.pending, (s) => { s.quoting = true; })
    .addCase(refreshQuote.fulfilled, (s, { payload }) => { s.quoting = false; s.quote = payload; })
    .addCase(refreshQuote.rejected, (s) => { s.quoting = false; }),
});

export const persistCart = (state) => localStorage.setItem(KEY, JSON.stringify({ items: state.cart.items, couponCode: state.cart.couponCode }));
export const selectCartCount = (s) => s.cart.items.reduce((n, i) => n + i.quantity, 0);
export const cartActions = cartSlice.actions;
export default cartSlice.reducer;
