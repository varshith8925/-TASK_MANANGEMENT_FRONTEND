import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { taskRemoved, taskUpserted } from '../features/tasks/taskSlice';
import { subscribeToWorkspace } from '../services/socket';

// Joins the workspace room and keeps the Redux store in sync with task_created /
// task_updated / task_deleted events, without any page reload.
export function useRealtime(workspaceId) {
    const dispatch = useDispatch();

    useEffect(
        () =>
            subscribeToWorkspace(workspaceId, {
                task_created: (task) => dispatch(taskUpserted(task)),
                task_updated: (task) => dispatch(taskUpserted(task)),
                task_deleted: (payload) => dispatch(taskRemoved(payload?.id ?? payload)),
            }),
        [workspaceId, dispatch],
    );
}
