// Connects once with the JWT in the handshake and maps server events to Redux actions
import { createContext, useContext, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import { API_URL, getToken } from '@api/client.js';
import { notify } from '@store/notificationsSlice.js';
import { money } from '@helpers/format.js';

export const SOCKET_EVENTS = { NEW_ORDER: 'NEW_ORDER', ORDER_UPDATED: 'ORDER_UPDATED', NEW_REVIEW: 'NEW_REVIEW', NEW_MESSAGE: 'NEW_MESSAGE' };
const SocketContext = createContext(null);

function ding() {
  try {
    const ctx = new AudioContext(); const o = ctx.createOscillator(); const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination); o.frequency.value = 880; g.gain.setValueAtTime(0.15, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    o.start(); o.stop(ctx.currentTime + 0.6);
  } catch { /* no audio */ }
}

export function SocketProvider({ children }) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [socket, setSocket] = useState(null);
  useEffect(() => {
    if (!user) return undefined;
    const s = io(API_URL, { transports: ['websocket'], auth: { token: getToken() } });
    s.on(SOCKET_EVENTS.NEW_ORDER, (o) => { dispatch(notify.newOrder()); dispatch(notify.toast({ text: `🛍 New order ${o.number} – ${money(o.total)}`, link: `/orders/${o._id}` })); ding(); });
    s.on(SOCKET_EVENTS.ORDER_UPDATED, () => dispatch(notify.refresh()));
    s.on(SOCKET_EVENTS.NEW_REVIEW, (r) => dispatch(notify.toast({ text: `★ New ${r.rating}-star review for ${r.productName}`, link: '/reviews' })));
    s.on(SOCKET_EVENTS.NEW_MESSAGE, (m) => dispatch(notify.toast({ text: `✉ New message from ${m.name}`, link: '/messages' })));
    setSocket(s);
    return () => s.disconnect();
  }, [user, dispatch]);
  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
}
export const useSocket = () => useContext(SocketContext);
