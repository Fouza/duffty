// Toasts + live counters fed by socket events (SocketProvider)
import { createSlice } from '@reduxjs/toolkit';
let id = 0;
const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: { toasts: [], newOrders: 0, refreshKey: 0 },
  reducers: {
    toast: { reducer(s, { payload }) { s.toasts.push(payload); }, prepare: (p) => ({ payload: { id: ++id, type: 'success', ...(typeof p === 'string' ? { text: p } : p) } }) },
    dismiss(s, { payload }) { s.toasts = s.toasts.filter((t) => t.id !== payload); },
    newOrder(s) { s.newOrders += 1; s.refreshKey += 1; },
    clearNewOrders(s) { s.newOrders = 0; },
    refresh(s) { s.refreshKey += 1; },
  },
});
export const notify = notificationsSlice.actions;
export default notificationsSlice.reducer;
