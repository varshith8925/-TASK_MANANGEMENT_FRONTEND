import { Draggable } from '@hello-pangea/dnd';
import { formatDate, isOverdue } from '../utils/dates';
import { htmlToText } from '../utils/sanitize';
import Avatar from './Avatar';
import PriorityBadge from './PriorityBadge';

export default function TaskCard({ task, index, assignee, onOpen, dragDisabled }) {
  const preview = htmlToText(task.description);
  const subtasks = task.subtasks ?? [];
  const doneSubtasks = subtasks.filter((s) => s.isCompleted).length;
  const overdue = isOverdue(task);

  return (
    <Draggable draggableId={task.id} index={index} isDragDisabled={dragDisabled}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onOpen(task.id)}
          onKeyDown={(event) => event.key === 'Enter' && onOpen(task.id)}
          className={`cursor-pointer rounded-lg border bg-white p-3 shadow-sm transition hover:shadow ${
            snapshot.isDragging ? 'border-blue-400 shadow-lg ring-2 ring-blue-200' : 'border-slate-200'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">{task.title}</h3>
            <PriorityBadge priority={task.priority} />
          </div>

          {preview && <p className="mt-1 line-clamp-2 text-xs text-slate-500">{preview}</p>}

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            {task.dueDate && (
              <span className={overdue ? 'font-semibold text-red-600' : ''}>
                {overdue ? 'Overdue · ' : 'Due '}
                {formatDate(task.dueDate)}
              </span>
            )}
            {subtasks.length > 0 && (
              <span>
                ☑ {doneSubtasks}/{subtasks.length}
              </span>
            )}
            {(task.comments?.length ?? 0) > 0 && <span>💬 {task.comments.length}</span>}
            {assignee && (
              <span className="ml-auto">
                <Avatar user={assignee} />
              </span>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}
