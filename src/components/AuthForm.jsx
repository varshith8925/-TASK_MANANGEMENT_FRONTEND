import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { clearAuthError, login, register } from '../features/auth/authSlice';
import { USE_MOCK } from '../services/config';

const inputClass =
  'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200';

export default function AuthForm({ mode }) {
  const isLogin = mode === 'login';
  const dispatch = useDispatch();
  const { status, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ email: '', password: '', confirm: '' });
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    dispatch(clearAuthError());
  }, [mode, dispatch]);

  const onChange = (event) => setForm((f) => ({ ...f, [event.target.name]: event.target.value }));

  const onSubmit = (event) => {
    event.preventDefault();
    setLocalError('');
    const email = form.email.trim();

    if (!/^\S+@\S+\.\S+$/.test(email)) return setLocalError('Enter a valid email address.');
    if (!form.password) return setLocalError('Password is required.');
    if (!isLogin && form.password.length < 6) {
      return setLocalError('Password must be at least 6 characters.');
    }
    if (!isLogin && form.password !== form.confirm) return setLocalError('Passwords do not match.');

    const credentials = { email, password: form.password };
    return dispatch(isLogin ? login(credentials) : register(credentials));
  };

  const message = localError || error;

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-lg ring-1 ring-slate-200">
        <h1 className="text-2xl font-bold text-slate-900">
          {isLogin ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isLogin ? 'Sign in to your Kanban workspace.' : 'Start organising your team’s tasks.'}
        </p>

        {USE_MOCK && (
          <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Demo mode: accounts and tasks are stored in this browser only. Register first, then
            sign in.
          </p>
        )}

        <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
          <label className="block text-sm font-medium text-slate-700">
            Email
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={form.email}
              onChange={onChange}
              className={inputClass}
              placeholder="you@example.com"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Password
            <input
              type="password"
              name="password"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              value={form.password}
              onChange={onChange}
              className={inputClass}
            />
          </label>
          {!isLogin && (
            <label className="block text-sm font-medium text-slate-700">
              Confirm password
              <input
                type="password"
                name="confirm"
                autoComplete="new-password"
                value={form.confirm}
                onChange={onChange}
                className={inputClass}
              />
            </label>
          )}

          {message && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
          >
            {status === 'loading' ? 'Please wait…' : isLogin ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-600">
          {isLogin ? 'New here? ' : 'Already have an account? '}
          <Link
            to={isLogin ? '/register' : '/login'}
            className="font-medium text-blue-600 hover:underline"
          >
            {isLogin ? 'Create an account' : 'Sign in'}
          </Link>
        </p>
      </div>
    </div>
  );
}
