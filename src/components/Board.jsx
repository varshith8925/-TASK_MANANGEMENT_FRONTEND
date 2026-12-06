import { DragDropContext } from '@hello-pangea/dnd';
import { useDispatch } from 'react-redux';
import { moveTask } from '../features/tasks/taskSlice';
import { STATUSES } from '../utils/constants';
import Column from './Column';

export default function Board({ columns, memberMap, onOpen, onAdd, dragDisabled }) {
  const dispatch = useDispatch();

  const onDragEnd = ({ source, destination, draggableId }) => {
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    // Optimistic update + PUT /api/tasks/:id { status, order }
    dispatch(moveTask({ id: draggableId, status: destination.droppableId, order: destination.index }));
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {STATUSES.map((status) => (
          <Column
            key={status}
            status={status}
            tasks={columns[status]}
            memberMap={memberMap}
            onOpen={onOpen}
            onAdd={onAdd}
            dragDisabled={dragDisabled}
          />
        ))}
      </div>
    </DragDropContext>
  );
}
