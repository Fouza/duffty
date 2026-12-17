import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as adminApi from '@api/admin.js';
import { getToken, setToken } from '@api/client.js';

export const loadMe = createAsyncThunk('auth/me', async () => (getToken() ? adminApi.fetchMe() : null));
export const doLogin = createAsyncThunk('auth/login', async (body) => { const r = await adminApi.login(body); setToken(r.token); return r.user; });

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, ready: false },
  reducers: { logout(s) { setToken(null); s.user = null; }, setUser(s, { payload }) { s.user = payload; } },
  extraReducers: (b) => b
    .addCase(loadMe.fulfilled, (s, { payload }) => { s.user = payload; s.ready = true; })
    .addCase(loadMe.rejected, (s) => { setToken(null); s.user = null; s.ready = true; })
    .addCase(doLogin.fulfilled, (s, { payload }) => { s.user = payload; s.ready = true; }),
});
export const authActions = authSlice.actions;
export const hasRole = (user, ...roles) => !!user && (user.roles.includes('superadmin') || roles.some((r) => user.roles.includes(r)));
export default authSlice.reducer;
