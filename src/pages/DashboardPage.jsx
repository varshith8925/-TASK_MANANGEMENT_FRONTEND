import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AssigneeChart from '../components/AssigneeChart';
import CompletionChart from '../components/CompletionChart';
import ErrorBanner from '../components/ErrorBanner';
import Spinner from '../components/Spinner';
import StatsCards from '../components/StatsCards';
import { fetchAnalytics } from '../features/analytics/analyticsSlice';

export default function DashboardPage() {
    const dispatch = useDispatch();
    const workspaceId = useSelector((state) => state.workspaces.currentId);
    const tasks = useSelector((state) => state.tasks.items);
    const { data, status, error } = useSelector((state) => state.analytics);

    // Changes whenever something that affects the numbers changes (including live socket updates).
    const signature = useMemo(
        () => tasks.map((t) => `${t.id}:${t.status}:${t.dueDate}:${t.assigneeId}`).join('|'),
        [tasks],
    );

    useEffect(() => {
        if (!workspaceId) return undefined;
        const timer = setTimeout(() => dispatch(fetchAnalytics(workspaceId)), 250);
        return () => clearTimeout(timer);
    }, [workspaceId, signature, dispatch]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl font-bold text-slate-900">Productivity dashboard</h1>
                <p className="text-sm text-slate-500">Live overview of your workspace’s progress.</p>
            </div>

            <ErrorBanner message={error} onRetry={() => dispatch(fetchAnalytics(workspaceId))} />

            {!data && status !== 'failed' ? (
                <Spinner label="Loading analytics…" />
            ) : (
                data && (
                    <>
                        <StatsCards totals={data.totals} />
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                            <CompletionChart data={data.completedOverTime} />
                            <AssigneeChart data={data.byAssignee} />
                        </div>
                    </>
                )
            )}
        </div>
    );
}
