// Browser-only fake backend (localStorage). It mirrors the real REST contract in docs/API.md,
// including 401/403 errors, role checks and the ordering rule, so the UI can be built and
// demoed before the Express server exists. Switch with VITE_USE_MOCK=false.
import { PRIORITIES, STATUSES } from '../utils/constants';
import { placeTask } from '../utils/ordering';
import { TOKEN_KEY } from './config';
import { mockBroadcast } from './socket';

const DB_KEY = 'kanban_mock_db';
const emptyDb = () => ({ users: [], workspaces: [], members: [], tasks: [] });

const load = () => {
    try {
        return JSON.parse(localStorage.getItem(DB_KEY)) || emptyDb();
    } catch {
        return emptyDb();
    }
};
const save = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db));

const uid = () =>
    globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
const now = () => new Date().toISOString();

const fail = (message, status = 400) => {
    const error = new Error(message);
    error.status = status;
    throw error;
};

const publicUser = (user) => (user ? { id: user.id, email: user.email, role: user.role } : null);

const sessionUser = (db) => {
    const token = localStorage.getItem(TOKEN_KEY) || '';
    const id = token.startsWith('mock.') ? token.slice(5) : null;
    const user = db.users.find((u) => u.id === id);
    if (!user) fail('Unauthorized', 401);
    return user;
};

const requireMember = (db, user, workspaceId) => {
    const membership = db.members.find((m) => m.workspaceId === workspaceId && m.userId === user.id);
    if (!membership) fail('Forbidden: you are not a member of this workspace', 403);
    return membership;
};

const requireAdmin = (db, user, workspaceId) => {
    const membership = requireMember(db, user, workspaceId);
    if (membership.role !== 'Admin') fail('Forbidden: Admin role required', 403);
};

const findTask = (db, id) => {
    const task = db.tasks.find((t) => t.id === id);
    if (!task) fail('Task not found', 404);
    return task;
};

const hydrate = (db, task) => ({
    ...task,
    comments: task.comments.map((c) => ({
        ...c,
        user: publicUser(db.users.find((u) => u.id === c.userId)),
    })),
});

const emit = (task, event = 'task_updated') => mockBroadcast(task.workspaceId, event, task);

const touchAndReturn = (db, task) => {
    task.updatedAt = now();
    save(db);
    const result = hydrate(db, task);
    emit(result);
    return result;
};

export const mockApi = {
    // ---------- auth ----------
    async register({ email, password }) {
        const db = load();
        if (!email || !password) fail('Email and password are required');
        if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
            fail('Email is already registered', 409);
        }
        // NOTE: mock only. The real backend stores a bcrypt hash.
        const user = { id: uid(), email, passwordHash: btoa(password), role: 'Member' };
        db.users.push(user);
        save(db);
        return { token: `mock.${user.id}`, user: publicUser(user) };
    },

    async login({ email, password }) {
        const db = load();
        const user = db.users.find((u) => u.email.toLowerCase() === (email || '').toLowerCase());
        if (!user || user.passwordHash !== btoa(password || '')) fail('Invalid email or password', 401);
        return { token: `mock.${user.id}`, user: publicUser(user) };
    },

    // ---------- workspaces ----------
    async getWorkspaces() {
        const db = load();
        const user = sessionUser(db);
        return db.members
            .filter((m) => m.userId === user.id)
            .map((m) => {
                const ws = db.workspaces.find((w) => w.id === m.workspaceId);
                return { id: ws.id, name: ws.name, ownerId: ws.ownerId, role: m.role };
            });
    },

    async createWorkspace(name) {
        const db = load();
        const user = sessionUser(db);
        if (!name?.trim()) fail('Workspace name is required');
        const workspace = { id: uid(), name: name.trim(), ownerId: user.id };
        db.workspaces.push(workspace);
        db.members.push({ userId: user.id, workspaceId: workspace.id, role: 'Admin' });
        save(db);
        return { ...workspace, role: 'Admin' };
    },

    async getWorkspace(id) {
        const db = load();
        const user = sessionUser(db);
        requireMember(db, user, id);
        const workspace = db.workspaces.find((w) => w.id === id);
        const members = db.members
            .filter((m) => m.workspaceId === id)
            .map((m) => ({ ...publicUser(db.users.find((u) => u.id === m.userId)), role: m.role }));
        return { ...workspace, members };
    },

    async inviteMember(id, { email, role = 'Member' }) {
        const db = load();
        const user = sessionUser(db);
        requireAdmin(db, user, id);
        const invited = db.users.find((u) => u.email.toLowerCase() === (email || '').toLowerCase());
        if (!invited) fail('No registered user with that email', 404);
        if (db.members.some((m) => m.workspaceId === id && m.userId === invited.id)) {
            fail('User is already a member', 409);
        }
        db.members.push({ userId: invited.id, workspaceId: id, role });
        save(db);
        return mockApi.getWorkspace(id);
    },

    // ---------- tasks ----------
    async getTasks(workspaceId) {
        const db = load();
        const user = sessionUser(db);
        requireMember(db, user, workspaceId);
        return db.tasks.filter((t) => t.workspaceId === workspaceId).map((t) => hydrate(db, t));
    },

    async createTask(workspaceId, body) {
        const db = load();
        const user = sessionUser(db);
        requireMember(db, user, workspaceId);
        if (!body.title?.trim()) fail('Title is required');
        const status = body.status || 'Pending';
        if (!STATUSES.includes(status)) fail('Invalid status');
        if (body.priority && !PRIORITIES.includes(body.priority)) fail('Invalid priority');

        const timestamp = now();
        const task = {
            id: uid(),
            title: body.title.trim(),
            description: body.description || '',
            status,
            priority: body.priority || 'Medium',
            dueDate: body.dueDate || null,
            assigneeId: body.assigneeId || null,
            order: db.tasks.filter((t) => t.workspaceId === workspaceId && t.status === status).length,
            workspaceId,
            subtasks: [],
            comments: [],
            createdAt: timestamp,
            updatedAt: timestamp,
            completedAt: status === 'Done' ? timestamp : null,
        };
        db.tasks.push(task);
        save(db);
        const result = hydrate(db, task);
        emit(result, 'task_created');
        return result;
    },

    async updateTask(id, body) {
        const db = load();
        const user = sessionUser(db);
        const task = findTask(db, id);
        requireMember(db, user, task.workspaceId);

        if ('title' in body && !body.title?.trim()) fail('Title is required');
        if (body.status !== undefined && !STATUSES.includes(body.status)) fail('Invalid status');
        if (body.priority !== undefined && !PRIORITIES.includes(body.priority)) fail('Invalid priority');

        const wasDone = task.status === 'Done';
        ['title', 'description', 'priority', 'dueDate', 'assigneeId'].forEach((key) => {
            if (key in body) task[key] = body[key];
        });

        if (body.status !== undefined || body.order !== undefined) {
            // Same transaction-like rule the real backend must apply: remove from old column,
            // insert at the requested index, renumber both columns (no duplicate order values).
            db.tasks = placeTask(db.tasks, id, body.status ?? task.status, body.order);
        }

        const updated = db.tasks.find((t) => t.id === id);
        if (updated.status === 'Done' && !wasDone) updated.completedAt = now();
        if (updated.status !== 'Done') updated.completedAt = null;
        return touchAndReturn(db, updated);
    },

    async deleteTask(id) {
        const db = load();
        const user = sessionUser(db);
        const task = findTask(db, id);
        requireAdmin(db, user, task.workspaceId);
        db.tasks = db.tasks.filter((t) => t.id !== id);
        // keep order indices contiguous in the column the task left
        db.tasks
            .filter((t) => t.workspaceId === task.workspaceId && t.status === task.status)
            .sort((a, b) => a.order - b.order)
            .forEach((t, index) => {
                t.order = index;
            });
        save(db);
        mockBroadcast(task.workspaceId, 'task_deleted', { id, workspaceId: task.workspaceId });
        return id;
    },

    // ---------- subtasks ----------
    async addSubtask(taskId, title) {
        const db = load();
        const user = sessionUser(db);
        const task = findTask(db, taskId);
        requireMember(db, user, task.workspaceId);
        if (!title?.trim()) fail('Subtask title is required');
        task.subtasks.push({ id: uid(), title: title.trim(), isCompleted: false, taskId });
        return touchAndReturn(db, task);
    },

    async updateSubtask(taskId, subtaskId, body) {
        const db = load();
        const user = sessionUser(db);
        const task = findTask(db, taskId);
        requireMember(db, user, task.workspaceId);
        const subtask = task.subtasks.find((s) => s.id === subtaskId);
        if (!subtask) fail('Subtask not found', 404);
        if ('title' in body) subtask.title = body.title;
        if ('isCompleted' in body) subtask.isCompleted = Boolean(body.isCompleted);
        return touchAndReturn(db, task);
    },

    async deleteSubtask(taskId, subtaskId) {
        const db = load();
        const user = sessionUser(db);
        const task = findTask(db, taskId);
        requireMember(db, user, task.workspaceId);
        task.subtasks = task.subtasks.filter((s) => s.id !== subtaskId);
        return touchAndReturn(db, task);
    },

    // ---------- comments ----------
    async addComment(taskId, content) {
        const db = load();
        const user = sessionUser(db);
        const task = findTask(db, taskId);
        requireMember(db, user, task.workspaceId);
        if (!content?.trim()) fail('Comment cannot be empty');
        task.comments.push({
            id: uid(),
            content: content.trim(),
            userId: user.id,
            taskId,
            createdAt: now(),
        });
        return touchAndReturn(db, task);
    },

    // ---------- analytics ----------
    async getAnalytics(workspaceId) {
        const db = load();
        const user = sessionUser(db);
        requireMember(db, user, workspaceId);
        const tasks = db.tasks.filter((t) => t.workspaceId === workspaceId);

        const total = tasks.length;
        const completed = tasks.filter((t) => t.status === 'Done').length;
        const pending = tasks.filter((t) => t.status === 'Pending').length;
        const inProgress = tasks.filter((t) => t.status === 'Processing').length;
        // Overdue: stored UTC dueDate is in the past and the task is not Done.
        const overdue = tasks.filter(
            (t) => t.dueDate && t.status !== 'Done' && new Date(t.dueDate).getTime() < Date.now(),
        ).length;

        const days = [];
        for (let i = 13; i >= 0; i -= 1) {
            const d = new Date();
            d.setUTCDate(d.getUTCDate() - i);
            days.push(d.toISOString().slice(0, 10));
        }
        const completedOverTime = days.map((date) => ({
            date,
            count: tasks.filter((t) => t.completedAt && t.completedAt.slice(0, 10) === date).length,
        }));

        const counts = new Map();
        tasks.forEach((t) => counts.set(t.assigneeId || null, (counts.get(t.assigneeId || null) || 0) + 1));
        const byAssignee = Array.from(counts, ([userId, count]) => {
            const assignee = db.users.find((u) => u.id === userId);
            return { userId, name: assignee ? assignee.email.split('@')[0] : 'Unassigned', count };
        });

        return {
            totals: {
                total,
                completed,
                pending,
                inProgress,
                overdue,
                completionPercentage: total ? Math.round((completed / total) * 100) : 0,
            },
            completedOverTime,
            byAssignee,
        };
    },
};
