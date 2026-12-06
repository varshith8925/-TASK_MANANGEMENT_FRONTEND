// Due dates are stored as UTC ISO strings (end of the chosen day, UTC).

export const toInputDate = (iso) => (iso ? new Date(iso).toISOString().slice(0, 10) : '');

export const fromInputDate = (value) => (value ? `${value}T23:59:59.000Z` : null);

export const formatDate = (iso) =>
    iso
        ? new Date(iso).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            timeZone: 'UTC',
        })
        : '';

export const formatDateTime = (iso) => (iso ? new Date(iso).toLocaleString() : '');

// Overdue = has a due date in the past and is not already Done.
export const isOverdue = (task) =>
    Boolean(task.dueDate) && task.status !== 'Done' && new Date(task.dueDate).getTime() < Date.now();
