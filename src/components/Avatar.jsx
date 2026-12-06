import { displayName, initials } from '../utils/user';

export default function Avatar({ user, size = 'sm' }) {
  const dimension = size === 'md' ? 'h-8 w-8 text-xs' : 'h-6 w-6 text-[10px]';
  return (
    <span
      title={displayName(user)}
      className={`inline-flex ${dimension} shrink-0 items-center justify-center rounded-full bg-slate-800 font-semibold text-white`}
    >
      {initials(user)}
    </span>
  );
}
