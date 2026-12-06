import axios from 'axios';
import { API_URL, TOKEN_KEY } from './config';

const http = axios.create({ baseURL: API_URL });

// Attach the JWT as a Bearer token on every request.
http.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Normalise errors to a plain Error(message) and signal expired sessions.
http.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        if (status === 401 && !error.config?.url?.includes('/auth/')) {
            window.dispatchEvent(new Event('kanban:unauthorized'));
        }
        const message =
            error.response?.data?.error ||
            error.response?.data?.message ||
            error.message ||
            'Something went wrong';
        const normalised = new Error(message);
        normalised.status = status;
        return Promise.reject(normalised);
    },
);

const data = (promise) => promise.then((res) => res.data);

export const realApi = {
    // auth
    register: (body) => data(http.post('/auth/register', body)),
    login: (body) => data(http.post('/auth/login', body)),

    // workspaces
    getWorkspaces: () => data(http.get('/workspaces')),
    createWorkspace: (name) => data(http.post('/workspaces', { name })),
    getWorkspace: (id) => data(http.get(`/workspaces/${id}`)),
    inviteMember: (id, body) => data(http.post(`/workspaces/${id}/invite`, body)),

    // tasks
    getTasks: (workspaceId) => data(http.get(`/workspaces/${workspaceId}/tasks`)),
    createTask: (workspaceId, body) => data(http.post(`/workspaces/${workspaceId}/tasks`, body)),
    updateTask: (id, body) => data(http.put(`/tasks/${id}`, body)),
    deleteTask: (id) => http.delete(`/tasks/${id}`).then(() => id),

    // subtasks & comments (all return the full updated task)
    addSubtask: (taskId, title) => data(http.post(`/tasks/${taskId}/subtasks`, { title })),
    updateSubtask: (taskId, subtaskId, body) =>
        data(http.put(`/tasks/${taskId}/subtasks/${subtaskId}`, body)),
    deleteSubtask: (taskId, subtaskId) => data(http.delete(`/tasks/${taskId}/subtasks/${subtaskId}`)),
    addComment: (taskId, content) => data(http.post(`/tasks/${taskId}/comments`, { content })),

    // analytics
    getAnalytics: (workspaceId) => data(http.get(`/workspaces/${workspaceId}/analytics`)),
};
