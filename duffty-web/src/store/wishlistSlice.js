import { createSlice } from '@reduxjs/toolkit';
const KEY = 'duffty_wishlist';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { slugs: load() },
  reducers: {
    toggle(s, { payload: slug }) { s.slugs = s.slugs.includes(slug) ? s.slugs.filter((x) => x !== slug) : [...s.slugs, slug]; },
  },
});
export const persistWishlist = (state) => localStorage.setItem(KEY, JSON.stringify(state.wishlist.slugs));
export const wishlistActions = wishlistSlice.actions;
export default wishlistSlice.reducer;
