import { createSlice } from '@reduxjs/toolkit';
const uiSlice = createSlice({
  name: 'ui',
  initialState: { searchOpen: false, menuOpen: false, cookieSettingsOpen: false },
  reducers: {
    setSearch(s, { payload }) { s.searchOpen = payload; },
    setMenu(s, { payload }) { s.menuOpen = payload; },
    setCookieSettings(s, { payload }) { s.cookieSettingsOpen = payload; },
  },
});
export const uiActions = uiSlice.actions;
export default uiSlice.reducer;
