import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  createTask,
  deleteTask,
  selectGroupedTasks,
  updateTask,
} from '../features/tasks/taskSlice';
import { PRIORITIES, STATUSES, STATUS_LABELS } from '../utils/constants';
import { fromInputDate, toInputDate } from '../utils/dates';
import { displayName } from '../utils/user';
import CommentSection from './CommentSection';
import Modal from './Modal';
import RichTextEditor from './RichTextEditor';
import SubtaskList from './SubtaskList';

const fieldClass =
  'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200';

// Used for both "create task" (taskId = null) and "edit task".
export default function TaskModal({ taskId, defaultStatus = 'Pending', members, memberMap, canDelete, onClose }) {
  const dispatch = useDispatch();
  const task = useSelector((state) => state.tasks.items.find((t) => t.id === taskId));
  const grouped = useSelector(selectGroupedTasks);
  const workspaceId = useSelector((state) => state.workspaces.currentId);
  const isEdit = Boolean(taskId);

  const [form, setForm] = useState(() => ({
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? defaultStatus,
    priority: task?.priority ?? 'Medium',
    dueDate: toInputDate(task?.dueDate),
    assigneeId: task?.assigneeId ?? '',
  }));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // The task was deleted by someone else while this modal was open.
  useEffect(() => {
    if (isEdit && !task) onClose();
  }, [isEdit, task, onClose]);

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const onSubmit = async (event) => {
    event.preventDefault();
    const title = form.title.trim();
    if (!title) return setError('Title is required.');

    setSaving(true);
    setError('');
    try {
      if (isEdit) {
        const changes = {};
        if (title !== task.title) changes.title = title;
        if (form.description !== (task.description ?? '')) changes.description = form.description;
        if (form.priority !== task.priority) changes.priority = form.priority;
        if (form.dueDate !== toInputDate(task.dueDate)) changes.dueDate = fromInputDate(form.dueDate);
        if (form.assigneeId !== (task.assigneeId ?? '')) changes.assigneeId = form.assigneeId || null;
        if (form.status !== task.status) {
          changes.status = form.status;
          changes.order = grouped[form.status].length; // append to the end of the new column
        }
        if (Object.keys(changes).length) {
          await dispatch(updateTask({ id: task.id, changes })).unwrap();
        }
      } else {
        await dispatch(
          createTask({
            workspaceId,
            title,
            description: form.description,
            status: form.status,
            priority: form.priority,
            dueDate: fromInputDate(form.dueDate),
            assigneeId: form.assigneeId || null,
          }),
        ).unwrap();
      }
      return onClose();
    } catch (err) {
      setSaving(false);
      return setError(typeof err === 'string' ? err : err?.message || 'Could not save the task.');
    }
  };

  const onDelete = async () => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try {
      await dispatch(deleteTask(task.id)).unwrap();
      onClose();
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Could not delete the task.');
    }
  };

  if (isEdit && !task) return null;

  return (
    <Modal title={isEdit ? 'Edit task' : 'New task'} onClose={onClose} size="lg">
      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-slate-700">
          Title
          <input
            autoFocus
            value={form.title}
            onChange={(event) => setField('title', event.target.value)}
            maxLength={120}
            placeholder="What needs to be done?"
            className={fieldClass}
          />
        </label>

        <div>
          <span className="block text-sm font-medium text-slate-700">Description</span>
          <div className="mt-1">
            <RichTextEditor
              initialValue={form.description}
              onChange={(html) => setField('description', html)}
              placeholder="Add details, notes or links…"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-sm font-medium text-slate-700">
            Status
            <select
              value={form.status}
              onChange={(event) => setField('status', event.target.value)}
              className={fieldClass}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Priority
            <select
              value={form.priority}
              onChange={(event) => setField('priority', event.target.value)}
              className={fieldClass}
            >
              {PRIORITIES.map((priority) => (
                <option key={priority}>{priority}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Due date
            <input
              type="date"
              value={form.dueDate}
              onChange={(event) => setField('dueDate', event.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Assignee
            <select
              value={form.assigneeId}
              onChange={(event) => setField('assigneeId', event.target.value)}
              className={fieldClass}
            >
              <option value="">Unassigned</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {displayName(member)}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            {isEdit && canDelete && (
              <button
                type="button"
                onClick={onDelete}
                className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Delete task
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
            >
              {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </div>
      </form>

      {isEdit ? (
        <div className="mt-6 space-y-6 border-t border-slate-200 pt-5">
          <SubtaskList task={task} />
          <CommentSection task={task} memberMap={memberMap} />
        </div>
      ) : (
        <p className="mt-4 text-xs text-slate-400">
          Create the task first, then you can add subtasks and comments.
        </p>
      )}
    </Modal>
  );
}
