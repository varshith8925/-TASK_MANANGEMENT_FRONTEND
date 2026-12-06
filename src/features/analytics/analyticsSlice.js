import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../../services/api';
import { loggedOut } from '../auth/authSlice';

export const fetchAnalytics = createAsyncThunk(
    'analytics/fetch',
    async (workspaceId, { rejectWithValue }) => {
        try {
            return await api.getAnalytics(workspaceId);
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

const initialState = { data: null, status: 'idle', error: null };

const analyticsSlice = createSlice({
    name: 'analytics',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchAnalytics.pending, (state) => {
                // keep showing the previous numbers while refreshing (no flicker)
                if (!state.data) state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchAnalytics.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.data = action.payload;
            })
            .addCase(fetchAnalytics.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload || action.error.message;
            })
            .addCase(loggedOut, () => initialState);
    },
});

export default analyticsSlice.reducer;
