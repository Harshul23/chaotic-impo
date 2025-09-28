import { io } from 'socket.io-client';

// Use the VITE_ environment variable for the backend URL
const URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

export const socket = io(URL);