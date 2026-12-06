import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink } from 'react-router-dom';
import { logout } from '../features/auth/authSlice';
import { selectMyRole, setCurrentWorkspace } from '../features/workspaces/workspaceSlice';
import { USE_MOCK } from '../services/config';
import CreateWorkspaceModal from './CreateWorkspaceModal';
import InviteModal from './InviteModal';

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium ${
    isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
  }`;

export default function Navbar() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const { list, currentId } = useSelector((state) => state.workspaces);
  const role = useSelector(selectMyRole);
  const [modal, setModal] = useState(null); // 'create' | 'invite' | null

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
        <span className="text-lg font-bold text-slate-900">▦ Kanban</span>

        <nav className="flex gap-1" aria-label="Main">
          <NavLink to="/" end className={linkClass}>
            Board
          </NavLink>
          <NavLink to="/dashboard" className={linkClass}>
            Dashboard
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <select
            value={currentId ?? ''}
            onChange={(event) => dispatch(setCurrentWorkspace(event.target.value))}
            aria-label="Workspace"
            className="max-w-[180px] rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm"
          >
            {list.map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setModal('create')}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm hover:bg-slate-50"
          >
            + New
          </button>
          {role === 'Admin' && (
            <button
              type="button"
              onClick={() => setModal('invite')}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm hover:bg-slate-50"
            >
              Invite
            </button>
          )}
        </div>

        <div className="ml-auto flex items-center gap-3">
          {USE_MOCK && (
            <span className="hidden rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800 sm:inline">
              Demo data
            </span>
          )}
          <span className="hidden text-sm text-slate-600 sm:inline">
            {user?.email} · {role}
          </span>
          <button
            type="button"
            onClick={() => dispatch(logout())}
            className="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
          >
            Log out
          </button>
        </div>
      </div>

      {modal === 'create' && <CreateWorkspaceModal onClose={() => setModal(null)} />}
      {modal === 'invite' && <InviteModal onClose={() => setModal(null)} />}
    </header>
  );
}
