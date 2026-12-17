// Single socket.io server instance. Import it anywhere to emit events.
import { Server } from 'socket.io';

export let socketIO = null;

export const SOCKET_EVENTS = {
  NEW_ORDER: 'NEW_ORDER',
  ORDER_UPDATED: 'ORDER_UPDATED',
  NEW_REVIEW: 'NEW_REVIEW',
  NEW_MESSAGE: 'NEW_MESSAGE',
};

export const STAFF_ROOM = 'staff';

export function attachSocket(httpServer, corsOrigin) {
  socketIO = new Server(httpServer, { cors: { origin: corsOrigin, credentials: true } });
  return socketIO;
}

// Safe emit: does nothing when sockets aren't attached (tests, scripts)
export function emitToStaff(event, payload) {
  socketIO?.to(STAFF_ROOM).emit(event, payload);
}
