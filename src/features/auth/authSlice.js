import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../../services/api';
import { TOKEN_KEY } from '../../services/config';

const USER_KEY = 'kanban_user';

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

const persist = ({ token, user }) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

const initialState = {
  user: readUser(),
  token: localStorage.getItem(TOKEN_KEY),
  status: 'idle',
  error: null,
};

const authThunk = (type, request) =>
  createAsyncThunk(type, async (credentials, { rejectWithValue }) => {
    try {
      const data = await request(credentials);
      persist(data);
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  });

export const login = authThunk('auth/login', (credentials) => api.login(credentials));
export const register = authThunk('auth/register', (credentials) => api.register(credentials));

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loggedOut: () => ({ user: null, token: null, status: 'idle', error: null }),
    clearAuthError: (state) => {
      state.error = null;
      state.status = 'idle';
    },
  },
  extraReducers: (builder) => {
    [login, register].forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.status = 'loading';
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.status = 'succeeded';
          state.user = action.payload.user;
          state.token = action.payload.token;
        })
        .addCase(thunk.rejected, (state, action) => {
          state.status = 'failed';
          state.error = action.payload || action.error.message;
        });
    });
  },
});

export const { loggedOut, clearAuthError } = authSlice.actions;

// Clears persisted session data, then resets the auth state (other slices reset on loggedOut too).
export const logout = () => (dispatch) => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  dispatch(loggedOut());
};

export default authSlice.reducer;
