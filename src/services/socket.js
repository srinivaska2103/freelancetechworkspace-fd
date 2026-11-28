import { io } from 'socket.io-client';
import { getActiveAccessToken } from '@/utils/sessionStorageHelper';

let socketInstance = null;

export const getSocket = () => {
  if (socketInstance) return socketInstance;

  // Retrieve token using getActiveAccessToken (supports tab-isolated session & localStorage fallback)
  let token = '';
  if (typeof window !== 'undefined') {
    try {
      token = getActiveAccessToken() || '';
      if (!token) {
        const authStorage = localStorage.getItem('auth-storage');
        if (authStorage) {
          const parsed = JSON.parse(authStorage);
          token = parsed?.state?.accessToken || '';
        }
      }
    } catch (e) {
      console.error('Error reading token for socket', e);
    }
  }

  const backendUrl = process.env.NEXT_PUBLIC_API_URL
    ? process.env.NEXT_PUBLIC_API_URL.replace('/api/v1', '')
    : 'http://localhost:5000';

  socketInstance = io(backendUrl, {
    auth: { token },
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 2000,
    transports: ['websocket', 'polling']
  });

  socketInstance.on('connect', () => {
    console.log('[Socket] Connected to real-time chat server:', socketInstance.id);
  });

  socketInstance.on('connect_error', (err) => {
    console.warn('[Socket] Connection error:', err.message);
  });

  return socketInstance;
};

export const updateSocketToken = (newToken) => {
  if (socketInstance) {
    socketInstance.auth = { token: newToken };
    socketInstance.disconnect().connect();
  }
};

export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
};
