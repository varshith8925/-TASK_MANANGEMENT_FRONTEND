import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../../services/api';
import { loggedOut } from '../auth/authSlice';

export const WORKSPACE_KEY = 'kanban_workspace';
const NO_MEMBERS = [];

const initialState = {
    list: [],
    currentId: localStorage.getItem(WORKSPACE_KEY),
    current: null, // { id, name, ownerId, members: [{ id, email, role }] }
    loaded: false,
    status: 'idle',
    error: null,
};

const thunk = (type, request) =>
    createAsyncThunk(type, async (arg, { rejectWithValue }) => {
        try {
            return await request(arg);
        } catch (error) {
            return rejectWithValue(error.message);
        }
    });

export const fetchWorkspaces = thunk('workspaces/fetchAll', () => api.getWorkspaces());
export const fetchWorkspace = thunk('workspaces/fetchOne', (id) => api.getWorkspace(id));
export const createWorkspace = thunk('workspaces/create', (name) => api.createWorkspace(name));
export const inviteMember = thunk('workspaces/invite', ({ workspaceId, email, role }) =>
    api.inviteMember(workspaceId, { email, role }),
);

const workspaceSlice = createSlice({
    name: 'workspaces',
    initialState,
    reducers: {
        setCurrentWorkspace: (state, action) => {
            state.currentId = action.payload;
            state.current = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchWorkspaces.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchWorkspaces.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.loaded = true;
                state.list = action.payload;
                // Fall back to the first workspace if the remembered one is not accessible.
                if (!action.payload.some((w) => w.id === state.currentId)) {
                    state.currentId = action.payload[0]?.id ?? null;
                    state.current = null;
                }
            })
            .addCase(fetchWorkspaces.rejected, (state, action) => {
                state.status = 'failed';
                state.loaded = true;
                state.error = action.payload || action.error.message;
            })
            .addCase(fetchWorkspace.fulfilled, (state, action) => {
                if (action.payload.id === state.currentId) state.current = action.payload;
            })
            .addCase(createWorkspace.fulfilled, (state, action) => {
                state.list.push({ ...action.payload, role: action.payload.role ?? 'Admin' });
                state.currentId = action.payload.id;
                state.current = null;
            })
            .addCase(inviteMember.fulfilled, (state, action) => {
                if (action.payload.id === state.currentId) state.current = action.payload;
            })
            .addCase(loggedOut, () => ({ ...initialState, currentId: null, loaded: false }));
    },
});

export const { setCurrentWorkspace } = workspaceSlice.actions;

export const selectMyRole = (state) =>
    state.workspaces.list.find((w) => w.id === state.workspaces.currentId)?.role ?? 'Member';

export const selectMembers = (state) => state.workspaces.current?.members ?? NO_MEMBERS;

export default workspaceSlice.reducer;
