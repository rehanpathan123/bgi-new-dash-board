import { io } from 'socket.io-client';

import { env } from '../config/env.js';
import { STORAGE_KEYS, storage } from '../utils/storage.js';

let socket = null;

export const connectSocket = () => {
  if (socket?.connected) return socket;
  const token = storage.get(STORAGE_KEYS.ACCESS_TOKEN);

  socket = io(env.socketUrl, {
    auth: { token },
    autoConnect: true,
    transports: ['websocket'],
    withCredentials: true,
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
