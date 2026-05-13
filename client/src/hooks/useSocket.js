import { useEffect } from 'react';

import { connectSocket, getSocket } from '../lib/socket.js';

export const useSocket = (event, handler) => {
  useEffect(() => {
    if (!event || !handler) return undefined;
    const socket = getSocket() ?? connectSocket();
    socket.on(event, handler);
    return () => socket.off(event, handler);
  }, [event, handler]);
};
