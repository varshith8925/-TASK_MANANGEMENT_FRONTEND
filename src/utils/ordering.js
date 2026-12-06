import { STATUSES } from './constants';

const byOrder = (a, b) => a.order - b.order;

const renumber = (list) =>
    list.map((task, index) => (task.order === index ? task : { ...task, order: index }));

/**
 * Moves a task to `status` at position `order` (0-based index inside that column)
 * and renumbers both the source and destination columns so order indices are
 * always contiguous (0..n-1) with no duplicates.
 *
 * The backend uses the same rule, so optimistic updates and server/socket
 * updates always converge to the same result.
 */
export function placeTask(tasks, id, status, order) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return tasks;

    const sourceStatus = task.status;
    const rest = tasks.filter((t) => t.id !== id);
    const destination = rest.filter((t) => t.status === status).sort(byOrder);

    const requested = Number.isInteger(order) ? order : destination.length;
    const index = Math.max(0, Math.min(requested, destination.length));
    destination.splice(index, 0, { ...task, status });

    const updated = new Map();
    renumber(destination).forEach((t) => updated.set(t.id, t));

    if (sourceStatus !== status) {
        renumber(rest.filter((t) => t.status === sourceStatus).sort(byOrder)).forEach((t) =>
            updated.set(t.id, t),
        );
    }

    const merged = rest.map((t) => updated.get(t.id) ?? t);
    merged.push(updated.get(id));
    return merged;
}

export function groupByStatus(tasks) {
    const groups = Object.fromEntries(STATUSES.map((status) => [status, []]));
    tasks.forEach((task) => {
        if (groups[task.status]) groups[task.status].push(task);
    });
    STATUSES.forEach((status) => groups[status].sort(byOrder));
    return groups;
}
