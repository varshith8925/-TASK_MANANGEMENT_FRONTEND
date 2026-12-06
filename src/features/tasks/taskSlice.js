import { createAsyncThunk, createSelector, createSlice, current } from '@reduxjs/toolkit';
import { api } from '../../services/api';
import { groupByStatus, placeTask } from '../../utils/ordering';
import { loggedOut } from '../auth/authSlice';

const emptyFilters = { search: '', priority: 'all', assignee: 'all' };

const initialState = {
    items: [],
    status: 'idle',
    error: null,
    filters: emptyFilters,
};

const thunk = (type, request) =>
    createAsyncThunk(type, async (arg, thunkApi) => {
        try {
            return await request(arg, thunkApi);
        } catch (error) {
            return thunkApi.rejectWithValue(error.message);
        }
    });

export const fetchTasks = thunk('tasks/fetch', (workspaceId) => api.getTasks(workspaceId));

export const createTask = thunk('tasks/create', ({ workspaceId, ...body }) =>
    api.createTask(workspaceId, body),
);

export const updateTask = thunk('tasks/update', ({ id, changes }) => api.updateTask(id, changes));

export const deleteTask = thunk('tasks/delete', (id) => api.deleteTask(id));

// Drag & drop: update the UI immediately (optimistic), persist with PUT /api/tasks/:id,
// and re-sync from the server if the request fails.
export const moveTask = thunk('tasks/move', async ({ id, status, order }, { dispatch, getState }) => {
    dispatch(taskMovedLocally({ id, status, order }));
    try {
        return await api.updateTask(id, { status, order });
    } catch (error) {
        const workspaceId = getState().workspaces.currentId;
        if (workspaceId) dispatch(fetchTasks(workspaceId));
        throw error;
    }
});

export const addSubtask = thunk('tasks/addSubtask', ({ taskId, title }) =>
    api.addSubtask(taskId, title),
);
export const toggleSubtask = thunk('tasks/toggleSubtask', ({ taskId, subtaskId, isCompleted }) =>
    api.updateSubtask(taskId, subtaskId, { isCompleted }),
);
export const removeSubtask = thunk('tasks/removeSubtask', ({ taskId, subtaskId }) =>
    api.deleteSubtask(taskId, subtaskId),
);
export const addComment = thunk('tasks/addComment', ({ taskId, content }) =>
    api.addComment(taskId, content),
);

// Insert or merge a task, then apply its status/order so every client converges.
const upsert = (state, task) => {
    const index = state.items.findIndex((t) => t.id === task.id);
    if (index === -1) state.items.push(task);
    else state.items[index] = { ...state.items[index], ...task };

    if (task.status !== undefined && Number.isInteger(task.order)) {
        state.items = placeTask(current(state.items), task.id, task.status, task.order);
    }
};

const taskSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
        // used by socket events: task_created / task_updated
        taskUpserted: (state, action) => upsert(state, action.payload),
        // used by socket event: task_deleted
        taskRemoved: (state, action) => {
            state.items = state.items.filter((t) => t.id !== action.payload);
        },
        taskMovedLocally: (state, action) => {
            const { id, status, order } = action.payload;
            state.items = placeTask(current(state.items), id, status, order);
        },
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        resetFilters: (state) => {
            state.filters = emptyFilters;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchTasks.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchTasks.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(fetchTasks.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload || action.error.message;
            })
            .addCase(deleteTask.fulfilled, (state, action) => {
                state.items = state.items.filter((t) => t.id !== action.payload);
            })
            .addCase(loggedOut, () => initialState);

        [createTask, updateTask, moveTask, addSubtask, toggleSubtask, removeSubtask, addComment].forEach(
            (asyncThunk) => {
                builder.addCase(asyncThunk.fulfilled, (state, action) => upsert(state, action.payload));
            },
        );
    },
});

export const { taskUpserted, taskRemoved, taskMovedLocally, setFilters, resetFilters } =
    taskSlice.actions;

export const selectGroupedTasks = createSelector([(state) => state.tasks.items], groupByStatus);

export default taskSlice.reducer;
