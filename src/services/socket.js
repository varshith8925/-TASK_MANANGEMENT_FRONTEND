import { io } from 'socket.io-client';
import { SOCKET_URL, TOKEN_KEY, USE_MOCK } from './config';

const MOCK_CHANNEL = 'kanban-mock-realtime';
const EVENTS = ['task_created', 'task_updated', 'task_deleted'];

let mockChannel = null;

// Mock mode only: used by mockApi to simulate the server broadcasting to a workspace room.
// BroadcastChannel delivers to *other* tabs, so open the app in two tabs to see live sync.
export function mockBroadcast(workspaceId, event, payload) {
    if (typeof BroadcastChannel === 'undefined') return;
    if (!mockChannel) mockChannel = new BroadcastChannel(MOCK_CHANNEL);
    mockChannel.postMessage({ workspaceId, event, payload });
}

/**
 * Subscribe to real-time task events of one workspace.
 * handlers: { task_created, task_updated, task_deleted }
 * Returns an unsubscribe function.
 */
export function subscribeToWorkspace(workspaceId, handlers) {
    if (!workspaceId) return () => { };

    if (USE_MOCK) {
        if (typeof BroadcastChannel === 'undefined') return () => { };
        const channel = new BroadcastChannel(MOCK_CHANNEL);
        channel.onmessage = (event) => {
            const message = event.data;
            if (message.workspaceId === workspaceId) handlers[message.event]?.(message.payload);
        };
        return () => channel.close();
    }

    const socket = io(SOCKET_URL, {
        auth: { token: localStorage.getItem(TOKEN_KEY) },
        transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => socket.emit('join_workspace', workspaceId));
    EVENTS.forEach((event) => socket.on(event, (payload) => handlers[event]?.(payload)));

    return () => {
        socket.emit('leave_workspace', workspaceId);
        socket.disconnect();
    };
}
