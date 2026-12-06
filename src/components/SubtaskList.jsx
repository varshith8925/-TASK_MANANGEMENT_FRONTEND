import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addSubtask, removeSubtask, toggleSubtask } from '../features/tasks/taskSlice';

export default function SubtaskList({ task }) {
  const dispatch = useDispatch();
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const subtasks = task.subtasks ?? [];
  const done = subtasks.filter((s) => s.isCompleted).length;
  const percent = subtasks.length ? Math.round((done / subtasks.length) * 100) : 0;

  const run = async (action) => {
    setError('');
    const result = await dispatch(action);
    if (result.meta.requestStatus === 'rejected') setError(result.payload || 'Action failed.');
    return result;
  };

  const onAdd = async (event) => {
    event.preventDefault();
    if (!title.trim()) return;
    const result = await run(addSubtask({ taskId: task.id, title: title.trim() }));
    if (result.meta.requestStatus === 'fulfilled') setTitle('');
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700">Subtasks</h3>
        {subtasks.length > 0 && (
          <span className="text-xs text-slate-500">
            {done}/{subtasks.length} done
          </span>
        )}
      </div>

      {subtasks.length > 0 && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full bg-emerald-500 transition-all" style={{ width: `${percent}%` }} />
        </div>
      )}

      <ul className="mt-2 space-y-1">
        {subtasks.map((subtask) => (
          <li key={subtask.id} className="group flex items-center gap-2 rounded px-1 py-1 hover:bg-slate-50">
            <input
              type="checkbox"
              checked={subtask.isCompleted}
              onChange={(event) =>
                run(
                  toggleSubtask({
                    taskId: task.id,
                    subtaskId: subtask.id,
                    isCompleted: event.target.checked,
                  }),
                )
              }
              className="h-4 w-4"
              aria-label={`Mark "${subtask.title}" as done`}
            />
            <span
              className={`flex-1 text-sm ${
                subtask.isCompleted ? 'text-slate-400 line-through' : 'text-slate-800'
              }`}
            >
              {subtask.title}
            </span>
            <button
              type="button"
              onClick={() => run(removeSubtask({ taskId: task.id, subtaskId: subtask.id }))}
              aria-label={`Delete subtask "${subtask.title}"`}
              className="text-slate-400 opacity-0 hover:text-red-600 focus:opacity-100 group-hover:opacity-100"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={onAdd} className="mt-2 flex gap-2">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Add a checklist item"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
        <button
          type="submit"
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50"
        >
          Add
        </button>
      </form>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
