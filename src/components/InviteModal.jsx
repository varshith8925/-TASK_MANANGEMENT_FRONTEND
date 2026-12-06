import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { inviteMember, selectMembers } from '../features/workspaces/workspaceSlice';
import { ROLES } from '../utils/constants';
import { displayName } from '../utils/user';
import Avatar from './Avatar';
import Modal from './Modal';

export default function InviteModal({ onClose }) {
  const dispatch = useDispatch();
  const workspaceId = useSelector((state) => state.workspaces.currentId);
  const members = useSelector(selectMembers);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Member');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address.');
    setSaving(true);
    const result = await dispatch(inviteMember({ workspaceId, email: email.trim(), role }));
    setSaving(false);
    if (result.meta.requestStatus === 'fulfilled') {
      setSuccess(`${email.trim()} was added as ${role}.`);
      return setEmail('');
    }
    return setError(result.payload || 'Could not invite this user.');
  };

  return (
    <Modal title="Invite people" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            autoFocus
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="teammate@example.com"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          <select
            value={role}
            onChange={(event) => setRole(event.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            aria-label="Role"
          >
            {ROLES.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {success && <p className="text-sm text-emerald-600">{success}</p>}
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
        >
          {saving ? 'Inviting…' : 'Send invite'}
        </button>
        <p className="text-xs text-slate-500">The person must already have an account.</p>
      </form>

      <h3 className="mt-6 text-sm font-semibold text-slate-700">Members ({members.length})</h3>
      <ul className="mt-2 divide-y divide-slate-100">
        {members.map((member) => (
          <li key={member.id} className="flex items-center gap-3 py-2">
            <Avatar user={member} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-800">{displayName(member)}</p>
              <p className="truncate text-xs text-slate-500">{member.email}</p>
            </div>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
              {member.role}
            </span>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
