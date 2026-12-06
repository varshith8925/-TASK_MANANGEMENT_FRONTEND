import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet } from 'react-router-dom';
import { fetchTasks } from '../features/tasks/taskSlice';
import { fetchWorkspace, fetchWorkspaces } from '../features/workspaces/workspaceSlice';
import { useRealtime } from '../hooks/useRealtime';
import CreateWorkspaceModal from './CreateWorkspaceModal';
import ErrorBanner from './ErrorBanner';
import Navbar from './Navbar';
import Spinner from './Spinner';

export default function Layout() {
  const dispatch = useDispatch();
  const { list, currentId, loaded, error } = useSelector((state) => state.workspaces);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    dispatch(fetchWorkspaces());
  }, [dispatch]);

  useEffect(() => {
    if (!currentId) return;
    dispatch(fetchWorkspace(currentId));
    dispatch(fetchTasks(currentId));
  }, [currentId, dispatch]);

  // Live task updates for the selected workspace (Socket.io room)
  useRealtime(currentId);

  if (!loaded) return <Spinner label="Loading workspaces…" />;

  if (!currentId || list.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-lg ring-1 ring-slate-200">
          <h1 className="text-xl font-bold text-slate-900">Create your first workspace</h1>
          <p className="mt-2 text-sm text-slate-500">
            A workspace holds your team’s board. You’ll be its Admin and can invite teammates.
          </p>
          <div className="mt-4">
            <ErrorBanner message={error} />
          </div>
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
          >
            Create workspace
          </button>
          {creating && <CreateWorkspaceModal onClose={() => setCreating(false)} />}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
