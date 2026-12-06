import { configureStore } from '@reduxjs/toolkit';
import analytics from '../features/analytics/analyticsSlice';
import auth from '../features/auth/authSlice';
import tasks from '../features/tasks/taskSlice';
import workspaces, { WORKSPACE_KEY } from '../features/workspaces/workspaceSlice';

export const store = configureStore({
  reducer: { auth, workspaces, tasks, analytics },
});

// Remember the selected workspace between reloads.
store.subscribe(() => {
  const { currentId } = store.getState().workspaces;
  if (currentId) localStorage.setItem(WORKSPACE_KEY, currentId);
  else localStorage.removeItem(WORKSPACE_KEY);
});
