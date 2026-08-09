import { Head, Link, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import EnhancedTaskDetailDrawer from '@/components/EnhancedTaskDetailDrawer';
import ClickUpTaskGroup from '@/components/ClickUpTaskGroup';
import AddGroupButton from '@/components/AddGroupButton';
import { DragDropContext } from '@hello-pangea/dnd';
import { useWorkspace } from '@/Context/WorkspaceContext';
import ClickUpTaskList from '@/components/ClickUpTaskList';
import { ArrowLeft, Search, Filter, LayoutGrid, List, X } from 'lucide-react';
import { useState, useCallback } from 'react';
import { LayoutGroup } from 'framer-motion';
import axios from 'axios';
import { usePage } from '@inertiajs/react';

export default function ClickUpTasks({ project, tasks, taskGroups, teamMembers }) {
    const { props, auth } = usePage();
    const { currentWorkspace, userRole } = useWorkspace();
    const user = auth?.user || props?.auth?.user;

    const [localTasks, setLocalTasks] = useState(tasks || []);
    const [localGroups, setLocalGroups] = useState(taskGroups || []);
    const [selectedTask, setSelectedTask] = useState(null);
    const [showTaskDetail, setShowTaskDetail] = useState(false);
    const [requireAttachment, setRequireAttachment] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState('board');
    const [showFilterMenu, setShowFilterMenu] = useState(false);
    const [filters, setFilters] = useState({
        status: 'all',
        priority: 'all',
        assignee: 'all',
        dueDate: 'all'
    });
    const [isDragging, setIsDragging] = useState(false);
    const [pendingMove, setPendingMove] = useState(null);
    const [dragError, setDragError] = useState(null);

    const canEditTasks = userRole !== 'client';

    // Debug logging for team members
    console.log('🔍 ClickUpTasks - Team Members Debug:', {
        teamMembers: teamMembers,
        teamMembersCount: teamMembers?.length || 0,
        teamMembersData: teamMembers?.map(m => ({
            id: m.id,
            name: m.name,
            role: m.pivot?.role,
            hasPivot: !!m.pivot
        }))
    });

    // Filter team members to exclude clients (only team members can be assigned tasks)
    const assignableMembers = teamMembers?.filter(member => member.pivot?.role !== 'client') || [];

    console.log('🔍 ClickUpTasks - Assignable Members Debug:', {
        assignableMembers,
        assignableMembersCount: assignableMembers.length,
        assignableMembersData: assignableMembers.map(m => ({
            id: m.id,
            name: m.name,
            role: m.pivot?.role
        }))
    });

    // Sort groups by position (Kanban ordering)
    const sortedGroups = [...(localGroups || [])].sort((a, b) => {
        // Handle missing position (fallback to order_column for backward compatibility)
        const aPos = a.position !== undefined ? a.position : a.order_column || 999;
        const bPos = b.position !== undefined ? b.position : b.order_column || 999;
        return aPos - bPos;
    });

    // Filter tasks based on search and filters
    const filteredTasks = localTasks?.filter(task => {
        // Search filter
        const matchesSearch = !searchTerm ||
            task.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (task.description && task.description.toLowerCase().includes(searchTerm.toLowerCase()));

        if (!matchesSearch) return false;

        // Status filter
        if (filters.status !== 'all') {
            const taskGroup = localGroups.find(g => g.id === task.group_id);
            if (!taskGroup || taskGroup.name !== filters.status) return false;
        }

        // Priority filter
        if (filters.priority !== 'all') {
            if (task.priority !== filters.priority) return false;
        }

        // Assignee filter
        if (filters.assignee !== 'all') {
            if (filters.assignee === 'unassigned') {
                if (task.assigned_to_user_id) return false;
            } else {
                if (task.assigned_to_user_id != filters.assignee) return false;
            }
        }

        // Due date filter
        if (filters.dueDate !== 'all') {
            const dueDate = task.due_on || task.due_date;
            if (!dueDate) return false;

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const taskDueDate = new Date(dueDate);
            taskDueDate.setHours(0, 0, 0, 0);

            switch (filters.dueDate) {
                case 'overdue':
                    if (taskDueDate >= today) return false;
                    break;
                case 'today':
                    if (taskDueDate.getTime() !== today.getTime()) return false;
                    break;
                case 'week':
                    const weekFromNow = new Date(today);
                    weekFromNow.setDate(weekFromNow.getDate() + 7);
                    if (taskDueDate < today || taskDueDate > weekFromNow) return false;
                    break;
            }
        }

        return true;
    }) || [];

    // ─── Authorization Check ─────────────────────────────────────
    const canMoveTask = useCallback((task) => {
        // Clients cannot move tasks
        if (userRole === 'client') return false;

        // Admins can move any task
        if (userRole === 'admin') return true;

        // Members can move tasks if:
        // 1. Task is unassigned (assigned_to_user_id is null) - any team member can move
        // 2. Task is assigned to them
        // 3. Task was created by them
        if (userRole === 'member') {
            const assignedUserId = task.assigned_to_user_id;
            const currentUserId = user?.id;
            const createdById = task.created_by_user_id;

            // Unassigned tasks can be moved by all team members (matches drawer logic)
            if (assignedUserId == null) {
                console.log('🔍 Unassigned task - allowing move for team member', {
                    taskId: task.id,
                    taskName: task.name,
                    userId: currentUserId,
                    assignedUserId
                });
                return true;
            }

            // Assigned tasks can only be moved by the assigned user or creator
            return assignedUserId == currentUserId || createdById == currentUserId;
        }

        return false;
    }, [userRole, user]);

    // ─── Drag & Drop ───────────────────────────────────────────
    const handleDragEnd = useCallback(async (result) => {
        const { draggableId, source, destination } = result;

        // Reset drag error state
        setDragError(null);
        setIsDragging(false);

        if (!destination) return;
        if (source.droppableId === destination.droppableId && source.index === destination.index) return;

        const taskId = parseInt(draggableId);
        const originalGroupId = parseInt(source.droppableId);
        const newGroupId = parseInt(destination.droppableId);
        const newGroup = localGroups.find(g => g.id === newGroupId);
        const originalGroup = localGroups.find(g => g.id === originalGroupId);
        const task = localTasks.find(t => t.id === taskId);

        if (!task || !newGroup || !originalGroup) {
            console.error('❌ Invalid drag operation: missing task or group data');
            return;
        }

        // Authorization check
        if (!canMoveTask(task)) {
            setDragError('You do not have permission to move this task.');
            return;
        }


        // Proceed directly — no attachment required
        const isComplete = newGroup?.name === 'Complete';
        const isInProgress = newGroup?.name === 'In Progress';

        // Store original state for rollback
        const originalTasks = [...localTasks];

        // Optimistic update
        setLocalTasks(prev => prev.map(t =>
            t.id === taskId ? { ...t, group_id: newGroupId, completed: isComplete } : t
        ));

        try {
            setIsDragging(true);

            console.log('🔍 Drag-and-drop API call:', {
                taskId: taskId,
                taskName: task.name,
                assignedToUser: task.assigned_to_user_id,
                currentUserId: user?.id,
                canMoveTask: canMoveTask(task),
                fromGroup: originalGroupId,
                toGroup: newGroupId,
                workspaceId: currentWorkspace?.id || workspaceUser.currentWorkspace?.id,
                url: `/api/workspaces/${currentWorkspace?.id || workspaceUser.currentWorkspace?.id}/tasks/${taskId}`,
                payload: { group_id: newGroupId, completed: isComplete }
            });

            const response = await axios.patch(`/api/workspaces/${currentWorkspace?.id || workspaceUser.currentWorkspace?.id}/tasks/${taskId}`, {
                group_id: newGroupId,
                completed: isComplete,
            }, {
                headers: { 'Accept': 'application/json' },
                timeout: 10000
            });

            console.log('✅ Drag-and-drop API success:', response.data);

            // Success - clear any pending moves
            setPendingMove(null);

        } catch (error) {
            console.error('❌ Failed to move task:', error.response?.data || error.message);
            console.error('❌ Full error details:', {
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data,
                config: {
                    url: error.config?.url,
                    method: error.config?.method,
                    data: error.config?.data
                }
            });

            // Revert local state on error
            setLocalTasks(originalTasks);

            // Show specific error message
            const errorMessage = error.response?.data?.message ||
                error.response?.data?.error ||
                'Failed to move task. Please try again.';

            setDragError(errorMessage);

            // Clear error after 5 seconds
            setTimeout(() => setDragError(null), 5000);
        } finally {
            setIsDragging(false);
        }
    }, [localGroups, localTasks, canMoveTask, user]);

    // ─── Handle Drawer Close ──────────────────────────────────────
    const handleDrawerClose = useCallback(() => {
        setShowTaskDetail(false);
        setSelectedTask(null);
    }, []);


    // ─── Task Click ────────────────────────────────────────────
    const handleTaskClick = useCallback((task) => {
        setSelectedTask(task);
        setShowTaskDetail(true);
    }, []);

    // ─── Toggle Complete ───────────────────────────────────────
    const handleToggleTaskComplete = useCallback(async (task) => {
        const currentGroup = localGroups.find(g => g.id === task.group_id);
        const isCompleted = task.completed || currentGroup?.name === 'Complete';
        const targetGroupName = isCompleted ? 'To Do' : 'Complete';
        const targetGroup = localGroups.find(g => g.name === targetGroupName);
        if (!targetGroup) return;

        // Optimistic
        setLocalTasks(prev => prev.map(t =>
            t.id === task.id ? { ...t, group_id: targetGroup.id, completed: !isCompleted } : t
        ));

        try {
            await axios.patch(`/api/workspaces/${project.workspace_id}/tasks/${task.id}`, {
                group_id: targetGroup.id,
                completed: !isCompleted,
            }, { headers: { 'Accept': 'application/json' } });
        } catch (error) {
            console.error('❌ Failed to toggle:', error.response?.data || error.message);
            setLocalTasks(tasks);
        }
    }, [localGroups, tasks]);

    // ─── Add Task (optimistic) ─────────────────────────────────
    const handleAddTask = useCallback(async (taskData) => {
        const tempId = `temp-${Date.now()}`;
        const tempTask = {
            id: tempId,
            name: taskData.name,
            group_id: taskData.group_id,
            project_id: project.id,
            completed: false,
            rootSubtasks: [],
            comments: [],
            attachments: [],
            assigned_to_user: null,
            created_by_user: user,
        };
        setLocalTasks(prev => [...prev, tempTask]);

        try {
            console.log('🔍 Sending task creation request:', {
                ...taskData,
                project_id: project.id,
                _token: document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
            });

            const response = await axios.post(`/tasks`, {
                ...taskData,
                project_id: project.id,
                _token: document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
            }, { headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' } });

            console.log('🔍 Response status:', response.status);
            console.log('🔍 Response headers:', response.headers);
            console.log('🔍 Response data:', response.data);

            const newTask = response.data.task || response.data;
            console.log('🔍 New task created:', newTask);
            console.log('🔍 Task group_id:', newTask.group_id, 'Task task_group_id:', newTask.task_group_id);
            console.log('🔍 All tasks before update:', localTasks);

            setLocalTasks(prev => {
                const updated = prev.map(t =>
                    t.id === tempId
                        ? { ...newTask, rootSubtasks: newTask.rootSubtasks || [], comments: [], attachments: [] }
                        : t
                );
                console.log('🔍 Updated tasks list:', updated);
                return updated;
            });
        } catch (error) {
            console.error('❌ Failed to create task:', error.response?.data || error.message);

            // Show validation errors to user
            if (error.response?.status === 422) {
                console.error('❌ Validation errors:', error.response.data.errors);
                // You could add a toast notification here
            }

            setLocalTasks(prev => prev.filter(t => t.id !== tempId));
        }
    }, [project.id, user]);

    // ─── Add Group ─────────────────────────────────────────────
    const handleAddGroup = useCallback(async (groupData) => {
        try {
            console.log('🔍 Creating group:', groupData);
            const response = await axios.post(`/groups`, {
                ...groupData,
                project_id: project.id,
                _token: document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
            }, { headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' } });

            console.log('🔍 Group creation response:', response.data);

            if (response.data.success) {
                // Optimistically add the new group to local state
                const newGroup = response.data.group;
                console.log('🔍 Adding new group to state:', newGroup);

                setLocalGroups(prev => {
                    const updated = [...prev, newGroup];
                    console.log('🔍 Updated groups list:', updated);
                    return updated;
                });

                // Show success message to user
                alert('Group created successfully!');
            } else {
                console.error('❌ Failed to create group:', response.data.message);
                alert(`Failed to create group: ${response.data.message}`);
            }
        } catch (error) {
            console.error('❌ Failed to create group:', error.response?.data || error.message);
            alert(`Failed to create group: ${error.response?.data?.message || error.message}`);
        }
    }, [project.id, project.workspace_id]);

    // ─── Rename Group ─────────────────────────────────────────────
    const handleRenameGroup = useCallback(async (groupId, newName) => {
        try {
            const response = await axios.patch(`/groups/${groupId}`, {
                name: newName,
            }, { headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' } });

            if (response.data.success) {
                const updatedGroup = response.data.group || response.data;
                setLocalGroups(prev => prev.map(g => g.id === groupId ? updatedGroup : g));
            } else {
                console.error('❌ Failed to rename group:', response.data.message);
                throw new Error(response.data.message);
            }
        } catch (error) {
            console.error('❌ Failed to rename group:', error.response?.data || error.message);
            throw error;
        }
    }, []);

    // ─── Delete Group ─────────────────────────────────────────────
    const handleDeleteGroup = useCallback(async (groupId) => {
        try {
            // Find the group to get its tasks
            const groupToDelete = localGroups.find(g => g.id === groupId);
            if (!groupToDelete) return;

            // Move all tasks to "To Do" group
            const todoGroup = localGroups.find(g => g.name === 'To Do');
            if (todoGroup && groupToDelete.name !== 'To Do') {
                const tasksInGroup = localTasks.filter(t => t.group_id === groupId);
                for (const task of tasksInGroup) {
                    await axios.patch(`/api/workspaces/${project.workspace_id}/tasks/${task.id}`, {
                        group_id: todoGroup.id,
                    }, { headers: { 'Accept': 'application/json' } });
                }
                setLocalTasks(prev => prev.map(t =>
                    t.group_id === groupId ? { ...t, group_id: todoGroup.id } : t
                ));
            }

            // Delete the group
            const response = await axios.delete(`/groups/${groupId}`, {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
            });

            if (response.data.success) {
                setLocalGroups(prev => prev.filter(g => g.id !== groupId));
            } else {
                console.error('❌ Failed to delete group:', response.data.message);
                throw new Error(response.data.message);
            }
        } catch (error) {
            console.error('❌ Failed to delete group:', error.response?.data || error.message);
            throw error;
        }
    }, [localGroups, localTasks]);

    // ─── Reorder Groups ───────────────────────────────────────────
    const handleReorderGroups = useCallback(async (newOrder) => {
        try {
            const response = await axios.post(`/projects/${project.id}/groups/reorder`, {
                ordered_ids: newOrder,
            }, { headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' } });

            if (response.data.success) {
                // Refresh groups to get correct ordering
                const groupsResponse = await axios.get(`/projects/${project.id}/groups`, {
                    headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
                });
                setLocalGroups(groupsResponse.data.groups || groupsResponse.data);
            } else {
                console.error('❌ Failed to reorder groups:', response.data.message);
                if (response.data.errors) {
                    // Show validation errors to user
                    Object.values(response.data.errors).forEach(error => {
                        console.error('Validation error:', error);
                    });
                }
            }
        } catch (error) {
            console.error('❌ Failed to reorder groups:', error.response?.data || error.message);
        }
    }, [project.id]);

    // ─── List View Handlers ───────────────────────────────────────
    const handleStatusChange = useCallback(async (taskId, groupId) => {
        try {
            await axios.patch(`/api/workspaces/${project.workspace_id}/tasks/${taskId}`, {
                group_id: groupId,
            }, { headers: { 'Accept': 'application/json' } });

            setLocalTasks(prev => prev.map(t =>
                t.id === taskId ? { ...t, group_id: groupId } : t
            ));
        } catch (error) {
            console.error('❌ Failed to change status:', error.response?.data || error.message);
        }
    }, []);

    const handleAssigneeChange = useCallback(async (taskId, assigneeId) => {
        try {
            const response = await axios.patch(`/api/workspaces/${project.workspace_id}/tasks/${taskId}`, {
                assigned_to_user_id: assigneeId || null,
            }, { headers: { 'Accept': 'application/json' } });

            // Update local tasks with the response data (includes full assignedToUser object)
            if (response.data?.task) {
                setLocalTasks(prev => prev.map(t =>
                    t.id === taskId ? { ...t, ...response.data.task } : t
                ));
            } else {
                // Fallback: update with just the ID if response doesn't have full task
                const member = teamMembers?.find(m => m.id === assigneeId);
                setLocalTasks(prev => prev.map(t =>
                    t.id === taskId ? {
                        ...t,
                        assigned_to_user_id: assigneeId,
                        assignedToUser: member || null,
                        assigned_to_user: member || null
                    } : t
                ));
            }
        } catch (error) {
            console.error('❌ Failed to change assignee:', error.response?.data || error.message);
            // Show error to user
            if (error.response?.status === 403) {
                alert(error.response?.data?.message || 'You do not have permission to reassign this task.');
            }
        }
    }, [teamMembers]);

    const handleDueDateChange = useCallback(async (taskId, dueDate) => {
        try {
            await axios.patch(`/api/workspaces/${project.workspace_id}/tasks/${taskId}`, {
                due_on: dueDate,
            }, { headers: { 'Accept': 'application/json' } });

            setLocalTasks(prev => prev.map(t =>
                t.id === taskId ? { ...t, due_on: dueDate } : t
            ));
        } catch (error) {
            console.error('❌ Failed to change due date:', error.response?.data || error.message);
        }
    }, []);

    const handlePriorityChange = useCallback(async (taskId, priority) => {
        try {
            await axios.patch(`/api/workspaces/${project.workspace_id}/tasks/${taskId}`, {
                priority,
            }, { headers: { 'Accept': 'application/json' } });

            setLocalTasks(prev => prev.map(t =>
                t.id === taskId ? { ...t, priority } : t
            ));
        } catch (error) {
            console.error('❌ Failed to change priority:', error.response?.data || error.message);
        }
    }, []);


    // Sync selectedTask with localTasks so drawer reflects moves
    const currentSelectedTask = selectedTask
        ? localTasks.find(t => t.id === selectedTask.id) || selectedTask
        : null;

    return (
        <MainLayout title={project?.name || 'Project'}>
            <Head title={`${project?.name} - Tasks`} />

            {/* Error/Warning Toast */}
            {dragError && (
                <div className={`fixed top-4 right-4 z-50 border rounded-lg shadow-xl p-3 max-w-sm animate-in slide-in-from-right ${dragError.includes('Attachment required')
                    ? 'bg-amber-100 border-amber-300'
                    : 'bg-red-100 border-red-300'
                    }`}>
                    <div className="flex items-start gap-2">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${dragError.includes('Attachment required')
                            ? 'bg-amber-200'
                            : 'bg-red-200'
                            }`}>
                            <X className={`h-3 w-3 ${dragError.includes('Attachment required')
                                ? 'text-amber-700'
                                : 'text-red-700'
                                }`} />
                        </div>
                        <div className="flex-1">
                            <p className={`text-sm font-semibold mt-0.5 ${dragError.includes('Attachment required')
                                ? 'text-amber-900'
                                : 'text-red-900'
                                }`}>
                                {dragError.includes('Attachment required') ? 'Attachment Required' : 'Task Move Failed'}
                            </p>
                            <p className={`text-sm mt-0.5 ${dragError.includes('Attachment required')
                                ? 'text-amber-800'
                                : 'text-red-800'
                                }`}>
                                {dragError}
                            </p>
                        </div>
                        <button
                            onClick={() => setDragError(null)}
                            className={`transition-colors ${dragError.includes('Attachment required')
                                ? 'text-amber-600 hover:text-amber-800'
                                : 'text-red-600 hover:text-red-800'
                                }`}
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="bg-[#0f172a]/95 backdrop-blur-xl border-b border-white/10 px-6 py-3 sticky top-0 z-20">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/projects">
                            <Button variant="ghost" size="sm" className="text-white/60 hover:text-white hover:bg-white/10">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back
                            </Button>
                        </Link>
                        <div className="flex items-center gap-4">
                            <div>
                                <h1 className="text-lg font-bold text-white">{project?.name}</h1>
                                <p className="text-xs text-indigo-400 font-medium">{viewMode === 'board' ? 'Board View' : 'List View'}</p>
                            </div>
                            <div className="relative ml-4">
                                <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                                <Input
                                    placeholder="Search tasks..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-9 h-9 w-64 text-sm bg-white/5 border-white/10 text-white placeholder:text-white/40 focus:ring-1 focus:ring-indigo-500/50 focus:bg-white/10 transition-all rounded-xl"
                                />
                            </div>
                            <div className="flex items-center border border-white/10 rounded-xl overflow-hidden h-9 bg-white/5 p-0.5">
                                <button
                                    onClick={() => setViewMode('board')}
                                    className={`flex items-center gap-1.5 px-3 h-full text-xs font-bold transition-all rounded-lg ${viewMode === 'board' ? 'bg-indigo-500 text-white shadow-lg' : 'text-white/40 hover:text-white hover:bg-white/10'
                                        }`}
                                >
                                    <LayoutGrid className="h-3.5 w-3.5" /> Board
                                </button>
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={`flex items-center gap-1.5 px-3 h-full text-xs font-bold transition-all rounded-lg ${viewMode === 'list' ? 'bg-indigo-500 text-white shadow-lg' : 'text-white/40 hover:text-white hover:bg-white/10'
                                        }`}
                                >
                                    <List className="h-3.5 w-3.5" /> List
                                </button>
                            </div>
                            <DropdownMenu open={showFilterMenu} onOpenChange={setShowFilterMenu}>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" size="sm" className="h-9 bg-white/5 border-white/10 text-white/80 hover:bg-white/10 hover:text-white rounded-xl">
                                        <Filter className="h-3.5 w-3.5 mr-1.5 text-indigo-400" />
                                        Filter
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-72 bg-[#1e293b] border-white/10 shadow-2xl text-white">
                                    <DropdownMenuLabel className="text-xs font-bold text-white/70">Filter Tasks</DropdownMenuLabel>
                                    <DropdownMenuSeparator className="bg-white/10" />

                                    {/* Status Filter */}
                                    <div className="px-2 py-2">
                                        <label className="text-xs font-bold text-white/50 mb-1.5 block uppercase tracking-wider">Status</label>
                                        <select
                                            value={filters.status}
                                            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                                            className="w-full text-xs border border-white/10 bg-white/5 text-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500/50 focus:bg-white/10 transition-all"
                                        >
                                            <option value="all" className="bg-[#1e293b]">All Status</option>
                                            {sortedGroups.map(group => (
                                                <option key={group.id} value={group.name} className="bg-[#1e293b]">{group.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Priority Filter */}
                                    <div className="px-2 py-2">
                                        <label className="text-xs font-bold text-white/50 mb-1.5 block uppercase tracking-wider">Priority</label>
                                        <select
                                            value={filters.priority}
                                            onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
                                            className="w-full text-xs border border-white/10 bg-white/5 text-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500/50 focus:bg-white/10 transition-all"
                                        >
                                            <option value="all" className="bg-[#1e293b]">All Priorities</option>
                                            <option value="high" className="bg-[#1e293b]">High</option>
                                            <option value="medium" className="bg-[#1e293b]">Medium</option>
                                            <option value="normal" className="bg-[#1e293b]">Normal</option>
                                            <option value="low" className="bg-[#1e293b]">Low</option>
                                        </select>
                                    </div>

                                    {/* Assignee Filter */}
                                    <div className="px-2 py-2">
                                        <label className="text-xs font-bold text-white/50 mb-1.5 block uppercase tracking-wider">Assignee</label>
                                        <select
                                            value={filters.assignee}
                                            onChange={(e) => setFilters(prev => ({ ...prev, assignee: e.target.value }))}
                                            className="w-full text-xs border border-white/10 bg-white/5 text-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500/50 focus:bg-white/10 transition-all"
                                        >
                                            <option value="all" className="bg-[#1e293b]">All Assignees</option>
                                            <option value="unassigned" className="bg-[#1e293b]">Unassigned</option>
                                            {assignableMembers.map(member => (
                                                <option key={member.id} value={member.id} className="bg-[#1e293b]">{member.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Due Date Filter */}
                                    <div className="px-2 py-2">
                                        <label className="text-xs font-bold text-white/50 mb-1.5 block uppercase tracking-wider">Due Date</label>
                                        <select
                                            value={filters.dueDate}
                                            onChange={(e) => setFilters(prev => ({ ...prev, dueDate: e.target.value }))}
                                            className="w-full text-xs border border-white/10 bg-white/5 text-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500/50 focus:bg-white/10 transition-all"
                                        >
                                            <option value="all" className="bg-[#1e293b]">All Due Dates</option>
                                            <option value="overdue" className="bg-[#1e293b]">Overdue</option>
                                            <option value="today" className="bg-[#1e293b]">Due Today</option>
                                            <option value="week" className="bg-[#1e293b]">Due This Week</option>
                                        </select>
                                    </div>

                                    <DropdownMenuSeparator className="bg-white/10" />
                                    <DropdownMenuItem onClick={() => setFilters({ status: 'all', priority: 'all', assignee: 'all', dueDate: 'all' })} className="text-xs text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 focus:bg-indigo-500/10 cursor-pointer font-bold">
                                        Clear All Filters
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </div>
            </div>

            {/* Views */}
            {viewMode === 'board' ? (
                <div className="p-4 bg-[#0B0F14] min-h-[calc(100vh-120px)]">
                    {canEditTasks ? (
                        <DragDropContext
                            onDragStart={() => setIsDragging(true)}
                            onDragEnd={handleDragEnd}
                        >
                            <LayoutGroup id="task-board">
                                <div
                                    className="grid gap-4"
                                    style={{ gridTemplateColumns: `repeat(${localGroups.length}, minmax(250px, 1fr)) auto` }}
                                >
                                    {localGroups.map((group) => (
                                        <ClickUpTaskGroup
                                            key={group.id}
                                            group={group}
                                            tasks={filteredTasks}
                                            onTaskClick={handleTaskClick}
                                            onAddTask={handleAddTask}
                                            onToggleTaskComplete={handleToggleTaskComplete}
                                            onRenameGroup={handleRenameGroup}
                                            onDeleteGroup={handleDeleteGroup}
                                            canEdit={canEditTasks}
                                            canMoveTask={canMoveTask}
                                            isDragging={isDragging}
                                            teamMembers={assignableMembers}
                                        />
                                    ))}
                                    <AddGroupButton onAddGroup={handleAddGroup} canEdit={canEditTasks} />
                                </div>
                            </LayoutGroup>
                        </DragDropContext>
                    ) : (
                        <div
                            className="grid gap-4"
                            style={{ gridTemplateColumns: `repeat(${sortedGroups.length}, minmax(250px, 1fr))` }}
                        >
                            {sortedGroups.map((group) => (
                                <ClickUpTaskGroup
                                    key={group.id}
                                    group={group}
                                    tasks={filteredTasks}
                                    onTaskClick={handleTaskClick}
                                    onAddTask={handleAddTask}
                                    onToggleTaskComplete={handleToggleTaskComplete}
                                    onRenameGroup={handleRenameGroup}
                                    onDeleteGroup={handleDeleteGroup}
                                    canEdit={canEditTasks}
                                    teamMembers={assignableMembers}
                                />
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <div className="p-4 bg-[#0B0F14] min-h-[calc(100vh-120px)]">
                    <ClickUpTaskList
                        tasks={filteredTasks}
                        groups={localGroups}
                        teamMembers={assignableMembers}
                        canEdit={canEditTasks}
                        onTaskClick={handleTaskClick}
                        onToggleComplete={handleToggleTaskComplete}
                        onStatusChange={handleStatusChange}
                        onAssigneeChange={handleAssigneeChange}
                        onDueDateChange={handleDueDateChange}
                        onPriorityChange={handlePriorityChange}
                        projectId={project.workspace_id}
                    />
                </div>
            )}

            {/* Drawer */}
            <EnhancedTaskDetailDrawer
                task={currentSelectedTask}
                open={showTaskDetail}
                onClose={handleDrawerClose}
                onTaskUpdate={(updatedTask) => {
                    console.log('🔄 onTaskUpdate called:', {
                        taskId: updatedTask.id,
                        attachmentCount: updatedTask.attachments?.length || 0,
                        isArchived: !!updatedTask.archived_at
                    });

                    // If task is archived, remove it from local state immediately
                    if (updatedTask.archived_at) {
                        console.log('🗑️ Removing archived task from UI:', updatedTask.id);
                        setLocalTasks(prev => prev.filter(t => t.id !== updatedTask.id));
                        setSelectedTask(null);
                        setShowTaskDetail(false);
                    } else {
                        // Normal task update
                        setLocalTasks(prev => prev.map(t => t.id === updatedTask.id ? { ...t, ...updatedTask } : t));
                    }
                }}
                teamMembers={assignableMembers}
                taskGroups={localGroups}
                projectId={project?.id}
                currentUser={user}
                userRole={userRole}
            />
        </MainLayout>
    );
}
