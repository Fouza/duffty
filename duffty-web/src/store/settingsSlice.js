import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchPublicSettings, fetchPages, fetchCollections } from '@api/shop.js';

// Settings, footer pages and collections are loaded once at start
export const loadBootData = createAsyncThunk('settings/boot', async () => {
  const [settings, pages, collections] = await Promise.all([fetchPublicSettings(), fetchPages(), fetchCollections()]);
  return { settings, pages, collections };
});

const settingsSlice = createSlice({
  name: 'settings',
  initialState: { data: null, pages: [], collections: [], loading: true, error: null },
  reducers: {},
  extraReducers: (b) => b
    .addCase(loadBootData.pending, (s) => { s.loading = true; })
    .addCase(loadBootData.fulfilled, (s, { payload }) => { s.loading = false; s.data = payload.settings; s.pages = payload.pages; s.collections = payload.collections; })
    .addCase(loadBootData.rejected, (s, a) => { s.loading = false; s.error = a.error.message; }),
});
export default settingsSlice.reducer;
