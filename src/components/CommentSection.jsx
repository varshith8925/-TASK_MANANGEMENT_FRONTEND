import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addComment } from '../features/tasks/taskSlice';
import { formatDateTime } from '../utils/dates';
import { displayName } from '../utils/user';
import Avatar from './Avatar';

export default function CommentSection({ task, memberMap }) {
  const dispatch = useDispatch();
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [posting, setPosting] = useState(false);
  const comments = task.comments ?? [];

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!content.trim()) return;
    setPosting(true);
    setError('');
    const result = await dispatch(addComment({ taskId: task.id, content: content.trim() }));
    setPosting(false);
    if (result.meta.requestStatus === 'fulfilled') setContent('');
    else setError(result.payload || 'Could not post comment.');
  };

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700">Comments ({comments.length})</h3>

      <ul className="mt-2 space-y-3">
        {comments.map((comment) => {
          const author = comment.user ?? memberMap.get(comment.userId);
          return (
            <li key={comment.id} className="flex gap-2">
              <Avatar user={author} size="md" />
              <div className="min-w-0 flex-1 rounded-lg bg-slate-50 px-3 py-2">
                <p className="text-xs text-slate-500">
                  <span className="font-medium text-slate-700">{displayName(author)}</span> ·{' '}
                  {formatDateTime(comment.createdAt)}
                </p>
                <p className="mt-0.5 whitespace-pre-wrap break-words text-sm text-slate-800">
                  {comment.content}
                </p>
              </div>
            </li>
          );
        })}
        {comments.length === 0 && <li className="text-sm text-slate-400">No comments yet.</li>}
      </ul>

      <form onSubmit={onSubmit} className="mt-3 space-y-2">
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={2}
          placeholder="Write a comment…"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={posting || !content.trim()}
          className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {posting ? 'Posting…' : 'Post comment'}
        </button>
      </form>
    </div>
  );
}
