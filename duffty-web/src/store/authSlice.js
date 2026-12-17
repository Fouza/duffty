import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as accountApi from '@api/account.js';
import { getToken, setToken } from '@api/client.js';

export const loadMe = createAsyncThunk('auth/me', async () => (getToken() ? accountApi.fetchMe() : null));
export const doLogin = createAsyncThunk('auth/login', async (body) => { const r = await accountApi.login(body); setToken(r.token); return r.customer; });
export const doRegister = createAsyncThunk('auth/register', async (body) => { const r = await accountApi.register(body); setToken(r.token); return r.customer; });
export const doReset = createAsyncThunk('auth/reset', async (body) => { const r = await accountApi.resetPassword(body); setToken(r.token); return r.customer; });

const authSlice = createSlice({
  name: 'auth',
  initialState: { customer: null, ready: false },
  reducers: {
    logout(s) { setToken(null); s.customer = null; },
    setCustomer(s, { payload }) { s.customer = payload; },
  },
  extraReducers: (b) => b
    .addCase(loadMe.fulfilled, (s, { payload }) => { s.customer = payload; s.ready = true; })
    .addCase(loadMe.rejected, (s) => { setToken(null); s.customer = null; s.ready = true; })
    .addCase(doLogin.fulfilled, (s, { payload }) => { s.customer = payload; })
    .addCase(doRegister.fulfilled, (s, { payload }) => { s.customer = payload; })
    .addCase(doReset.fulfilled, (s, { payload }) => { s.customer = payload; }),
});
export const authActions = authSlice.actions;
export default authSlice.reducer;
