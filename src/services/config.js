// VITE_USE_MOCK=true  -> the whole app runs in the browser (localStorage), no backend needed.
// VITE_USE_MOCK=false -> talks to the real Express + Socket.io backend.
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

export const API_URL = import.meta.env.VITE_API_URL || '/api';

// undefined = same origin as the page (use the Vite proxy for /socket.io)
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || undefined;

export const TOKEN_KEY = 'kanban_token';
