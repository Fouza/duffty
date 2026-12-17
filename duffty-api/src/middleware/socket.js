// socket.io connection handlers. The JWT is verified in the handshake (blueprint 4.5, to-be).
import { verifyToken } from '../helpers/jwt.js';
import { STAFF_ROOM } from '../socket.js';

export default function registerSocketHandlers(io) {
  io.use((socket, next) => {
    try {
      const payload = verifyToken(socket.handshake.auth?.token);
      socket.data.user = payload;
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });
  io.on('connection', (socket) => {
    const user = socket.data.user;
    socket.join(String(user._id));
    if (user.type === 'staff') socket.join(STAFF_ROOM);
  });
}
