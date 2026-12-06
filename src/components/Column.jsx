import { Droppable } from '@hello-pangea/dnd';
import { STATUS_LABELS, STATUS_STYLES } from '../utils/constants';
import TaskCard from './TaskCard';

export default function Column({ status, tasks, memberMap, onOpen, onAdd, dragDisabled }) {
  const style = STATUS_STYLES[status];

  return (
    <section className="flex flex-col rounded-xl bg-slate-100 p-2" aria-label={STATUS_LABELS[status]}>
      <header className="flex items-center justify-between px-2 py-1.5">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} />
          <h2 className={`text-sm font-semibold ${style.text}`}>{STATUS_LABELS[status]}</h2>
          <span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-600">
            {tasks.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onAdd(status)}
          aria-label={`Add task to ${STATUS_LABELS[status]}`}
          className="rounded px-2 text-lg leading-none text-slate-500 hover:bg-white hover:text-slate-900"
        >
          +
        </button>
      </header>

      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`min-h-[160px] flex-1 space-y-2 rounded-lg p-1 transition-colors ${
              snapshot.isDraggingOver ? 'bg-blue-50' : ''
            }`}
          >
            {tasks.map((task, index) => (
              <TaskCard
                key={task.id}
                task={task}
                index={index}
                assignee={memberMap.get(task.assigneeId)}
                onOpen={onOpen}
                dragDisabled={dragDisabled}
              />
            ))}
            {provided.placeholder}
            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <p className="px-2 py-6 text-center text-xs text-slate-400">No tasks here yet</p>
            )}
          </div>
        )}
      </Droppable>
    </section>
  );
}
