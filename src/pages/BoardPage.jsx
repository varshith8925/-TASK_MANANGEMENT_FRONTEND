import { useCallback, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Board from '../components/Board';
import ErrorBanner from '../components/ErrorBanner';
import Spinner from '../components/Spinner';
import TaskModal from '../components/TaskModal';
import {
    fetchTasks,
    resetFilters,
    selectGroupedTasks,
    setFilters,
} from '../features/tasks/taskSlice';
import { selectMembers, selectMyRole } from '../features/workspaces/workspaceSlice';
import { PRIORITIES, STATUSES } from '../utils/constants';
import { htmlToText } from '../utils/sanitize';
import { displayName } from '../utils/user';

export default function BoardPage() {
    const dispatch = useDispatch();
    const grouped = useSelector(selectGroupedTasks);
    const { status, error, filters, items } = useSelector((state) => state.tasks);
    const workspaceId = useSelector((state) => state.workspaces.currentId);
    const members = useSelector(selectMembers);
    const role = useSelector(selectMyRole);
    const [modal, setModal] = useState(null); // { taskId, status }

    const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);
    const closeModal = useCallback(() => setModal(null), []);

    const filtersActive =
        filters.search.trim() !== '' || filters.priority !== 'all' || filters.assignee !== 'all';

    const columns = useMemo(() => {
        const query = filters.search.trim().toLowerCase();
        const matches = (task) => {
            if (query) {
                const haystack = `${task.title} ${htmlToText(task.description)}`.toLowerCase();
                if (!haystack.includes(query)) return false;
            }
            if (filters.priority !== 'all' && task.priority !== filters.priority) return false;
            if (filters.assignee === 'unassigned' && task.assigneeId) return false;
            if (filters.assignee !== 'all' && filters.assignee !== 'unassigned') {
                if (task.assigneeId !== filters.assignee) return false;
            }
            return true;
        };
        return Object.fromEntries(STATUSES.map((s) => [s, grouped[s].filter(matches)]));
    }, [grouped, filters]);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
                <input
                    type="search"
                    value={filters.search}
                    onChange={(event) => dispatch(setFilters({ search: event.target.value }))}
                    placeholder="Search tasks…"
                    aria-label="Search tasks"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:w-64"
                />
                <select
                    value={filters.priority}
                    onChange={(event) => dispatch(setFilters({ priority: event.target.value }))}
                    aria-label="Filter by priority"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                    <option value="all">All priorities</option>
                    {PRIORITIES.map((priority) => (
                        <option key={priority}>{priority}</option>
                    ))}
                </select>
                <select
                    value={filters.assignee}
                    onChange={(event) => dispatch(setFilters({ assignee: event.target.value }))}
                    aria-label="Filter by assignee"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                    <option value="all">Everyone</option>
                    <option value="unassigned">Unassigned</option>
                    {members.map((member) => (
                        <option key={member.id} value={member.id}>
                            {displayName(member)}
                        </option>
                    ))}
                </select>
                {filtersActive && (
                    <button
                        type="button"
                        onClick={() => dispatch(resetFilters())}
                        className="rounded-lg px-3 py-2 text-sm text-blue-600 hover:bg-blue-50"
                    >
                        Clear filters
                    </button>
                )}
                <button
                    type="button"
                    onClick={() => setModal({ taskId: null, status: 'Pending' })}
                    className="ml-auto rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
                >
                    + New task
                </button>
            </div>

            {filtersActive && (
                <p className="text-xs text-slate-500">
                    Drag &amp; drop is paused while filters are active, so positions stay accurate.
                </p>
            )}

            <ErrorBanner message={error} onRetry={() => dispatch(fetchTasks(workspaceId))} />

            {status === 'loading' && items.length === 0 ? (
                <Spinner label="Loading tasks…" />
            ) : (
                <Board
                    columns={columns}
                    memberMap={memberMap}
                    onOpen={(taskId) => setModal({ taskId, status: 'Pending' })}
                    onAdd={(columnStatus) => setModal({ taskId: null, status: columnStatus })}
                    dragDisabled={filtersActive}
                />
            )}

            {modal && (
                <TaskModal
                    taskId={modal.taskId}
                    defaultStatus={modal.status}
                    members={members}
                    memberMap={memberMap}
                    canDelete={role === 'Admin'}
                    onClose={closeModal}
                />
            )}
        </div>
    );
}
