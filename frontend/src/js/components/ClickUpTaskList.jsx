import React, { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import {
    CheckCircle2, Circle, MessageSquare, Paperclip, ChevronDown, ChevronRight,
    Calendar, Plus, User as UserIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import axios from 'axios';

const STATUS_COLORS = {
    'To Do': { bg: 'bg-white/5 border border-white/10', text: 'text-white/60', dot: 'bg-white/40' },
    'In Progress': { bg: 'bg-indigo-500/10 border border-indigo-500/20', text: 'text-indigo-300', dot: 'bg-indigo-400' },
    'Complete': { bg: 'bg-emerald-500/10 border border-emerald-500/20', text: 'text-emerald-400', dot: 'bg-emerald-400' },
};
const DEFAULT_STATUS = { bg: 'bg-purple-500/10 border border-purple-500/20', text: 'text-purple-300', dot: 'bg-purple-400' };

const PRIORITY_COLORS = {
    high: 'bg-red-500/20 text-red-300 border border-red-500/30',
    medium: 'bg-orange-500/20 text-orange-300 border border-orange-500/30',
    normal: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
    low: 'bg-white/10 text-white/50 border border-white/10',
};

function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const diff = d - now;
    const days = Math.ceil(diff / 86400000);
    if (days < 0) return { label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), overdue: true };
    if (days === 0) return { label: 'Today', overdue: false };
    if (days === 1) return { label: 'Tomorrow', overdue: false };
    return { label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), overdue: false };
}

// ─── Inline Status Picker ──────────────────────────────────
function StatusCell({ task, groups, canEdit, onStatusChange }) {
    const group = groups.find(g => g.id === task.group_id);
    const groupName = group?.name || 'Unknown';
    const colors = STATUS_COLORS[groupName] || DEFAULT_STATUS;

    if (!canEdit) {
        return (
            <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded truncate max-w-full text-[11px] font-bold shadow-sm', colors.bg, colors.text)}>
                <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', colors.dot)} />
                <span className="truncate">{groupName}</span>
            </span>
        );
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded max-w-full text-[11px] font-bold cursor-pointer hover:bg-white/10 transition-all shadow-sm', colors.bg, colors.text)}>
                    <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', colors.dot)} />
                    <span className="truncate">{groupName}</span>
                    <ChevronDown className="h-3 w-3 opacity-50 flex-shrink-0" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-40 z-50 bg-[#1e293b] border-white/10 text-white shadow-xl">
                {groups.map(g => {
                    const c = STATUS_COLORS[g.name] || DEFAULT_STATUS;
                    return (
                        <DropdownMenuItem
                            key={g.id}
                            className="text-xs hover:bg-white/10 focus:bg-white/10 cursor-pointer font-medium"
                            onClick={() => onStatusChange(task.id, g.id)}
                        >
                            <span className={cn('w-2 h-2 rounded-full mr-2.5 shadow-sm', c.dot)} />
                            {g.name}
                        </DropdownMenuItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

// ─── Inline Assignee Picker ────────────────────────────────
function AssigneeCell({ task, teamMembers, canEdit, onAssigneeChange }) {
    const assignee = task.assigned_to_user || task.assignedToUser;

    if (!canEdit) {
        return assignee ? (
            <div className="flex items-center gap-2">
                <Avatar className="h-5.5 w-5.5 border border-white/10 shadow-sm">
                    <AvatarImage src={assignee.avatar_url} />
                    <AvatarFallback className="text-[9px] bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">{assignee.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <span className="text-xs text-white/80 font-medium truncate max-w-[90px]">{assignee.name}</span>
            </div>
        ) : <span className="text-xs text-white/20 font-medium">—</span>;
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className="flex items-center justify-start gap-2 hover:bg-white/5 rounded px-1.5 py-1 transition-colors cursor-pointer w-full text-left">
                    {assignee ? (
                        <>
                            <Avatar className="h-5.5 w-5.5 border border-white/10 shadow-sm">
                                <AvatarImage src={assignee.avatar_url} />
                                <AvatarFallback className="text-[9px] bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">{assignee.name?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span className="text-xs text-white/80 font-medium truncate max-w-[90px]">{assignee.name}</span>
                        </>
                    ) : (
                        <span className="text-[11px] font-bold text-white/40 flex items-center gap-1.5 bg-white/5 border border-white/10 px-2 py-1 rounded-md">
                            <UserIcon className="h-3 w-3 text-indigo-400" /> Assign
                        </span>
                    )}
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48 z-50 bg-[#1e293b] border-white/10 text-white shadow-xl">
                <DropdownMenuItem className="text-xs text-white/40 hover:text-white hover:bg-white/10 focus:bg-white/10 cursor-pointer font-medium mb-1" onClick={() => onAssigneeChange(task.id, null)}>
                    <UserIcon className="h-3.5 w-3.5 mr-2" /> Unassign
                </DropdownMenuItem>
                <div className="h-px bg-white/10 my-1 mx-2" />
                {(teamMembers || []).map(m => (
                    <DropdownMenuItem key={m.id} className="text-xs hover:bg-white/10 focus:bg-white/10 cursor-pointer font-medium" onClick={() => onAssigneeChange(task.id, m.id)}>
                        <Avatar className="h-5 w-5 mr-2 border border-white/10">
                            <AvatarImage src={m.avatar_url} />
                            <AvatarFallback className="text-[8px] bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">{m.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="truncate">{m.name}</span>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

// ─── Inline Due Date Picker ────────────────────────────────
function DueDateCell({ task, canEdit, onDueDateChange }) {
    const dateInfo = formatDate(task.due_on || task.due_date);

    if (!canEdit) {
        return dateInfo.label ? (
            <span className={cn('text-[11px] font-bold px-2 py-0.5 rounded-md border',
                dateInfo.overdue ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-white/5 text-white/60 border-white/10'
            )}>
                {dateInfo.label}
            </span>
        ) : <span className="text-xs text-white/20 font-medium">—</span>;
    }

    return (
        <div className="relative">
            <input
                type="date"
                defaultValue={task.due_on ? task.due_on.split('T')[0]?.split(' ')[0] : (task.due_date ? task.due_date.split('T')[0]?.split(' ')[0] : '')}
                onChange={(e) => onDueDateChange(task.id, e.target.value || null)}
                className={cn(
                    'text-[11px] font-bold border outline-none cursor-pointer rounded-md px-2 py-1 w-[115px] transition-colors',
                    dateInfo.overdue
                        ? 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20'
                        : (task.due_on || task.due_date ? 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10 focus:border-indigo-500' : 'bg-transparent text-white/40 border-transparent hover:bg-white/5 focus:bg-white/5')
                )}
                style={{ colorScheme: 'dark' }}
            />
        </div>
    );
}

// ─── Inline Priority Picker ────────────────────────────────
function PriorityCell({ task, canEdit, onPriorityChange }) {
    if (!canEdit) {
        return task.priority ? (
            <span className={cn('text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize shadow-sm', PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.normal)}>
                {task.priority}
            </span>
        ) : <span className="text-xs text-white/20 font-medium">—</span>;
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className={cn(
                    'text-[10px] font-bold px-2.5 py-1 rounded-full capitalize cursor-pointer transition-all flex items-center shadow-sm',
                    task.priority ? PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.normal : 'text-white/40 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white'
                )}>
                    {task.priority || 'Set Priority'}
                    {task.priority && <ChevronDown className="h-3 w-3 ml-1.5 opacity-60 flex-shrink-0" />}
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-36 z-50 bg-[#1e293b] border-white/10 text-white shadow-xl">
                {['low', 'normal', 'medium', 'high'].map(priority => (
                    <DropdownMenuItem
                        key={priority}
                        className="text-xs capitalize hover:bg-white/10 focus:bg-white/10 cursor-pointer font-bold tracking-wide"
                        onClick={() => onPriorityChange(task.id, priority)}
                    >
                        <span className={cn('w-2 h-2 rounded-full mr-2.5 shadow-sm', {
                            'bg-red-400': priority === 'high',
                            'bg-orange-400': priority === 'medium',
                            'bg-blue-400': priority === 'normal',
                            'bg-white/50': priority === 'low',
                        })} />
                        {priority}
                    </DropdownMenuItem>
                ))}
                {task.priority && (
                    <>
                        <div className="h-px bg-white/10 my-1 mx-2" />
                        <DropdownMenuItem className="text-xs text-white/40 hover:text-white hover:bg-white/10 focus:bg-white/10 cursor-pointer font-medium" onClick={() => onPriorityChange(task.id, null)}>
                            Clear Priority
                        </DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

// ─── Activity Cell (read-only with quick actions) ───────────────
function ActivityCell({ task, canEdit, onTaskClick }) {
    const commentCount = task.comments_count || task.comments?.length || 0;
    const attachmentCount = task.attachments_count || task.attachments?.length || 0;

    return (
        <div className="flex items-center gap-3 text-white/30">
            {canEdit && (
                <button
                    onClick={() => onTaskClick(task)}
                    className="flex items-center gap-1.5 text-[11px] font-bold hover:text-indigo-400 transition-colors bg-white/5 hover:bg-indigo-500/10 px-2 py-1 rounded-md border border-white/5 hover:border-indigo-500/20"
                    title="Add comment"
                >
                    <MessageSquare className="h-3 w-3" /> {commentCount || '+'}
                </button>
            )}
            {!canEdit && commentCount > 0 && (
                <span className="flex items-center gap-1.5 text-[11px] font-bold bg-white/5 px-2 py-1 rounded-md border border-white/5">
                    <MessageSquare className="h-3 w-3" /> {commentCount}
                </span>
            )}
            {canEdit && (
                <button
                    onClick={() => onTaskClick(task)}
                    className="flex items-center gap-1.5 text-[11px] font-bold hover:text-indigo-400 transition-colors bg-white/5 hover:bg-indigo-500/10 px-2 py-1 rounded-md border border-white/5 hover:border-indigo-500/20"
                    title="Add attachment"
                >
                    <Paperclip className="h-3 w-3" /> {attachmentCount || '+'}
                </button>
            )}
            {!canEdit && attachmentCount > 0 && (
                <span className="flex items-center gap-1.5 text-[11px] font-bold bg-white/5 px-2 py-1 rounded-md border border-white/5">
                    <Paperclip className="h-3 w-3" /> {attachmentCount}
                </span>
            )}
            {commentCount === 0 && attachmentCount === 0 && !canEdit && (
                <span className="text-xs font-medium">—</span>
            )}
        </div>
    );
}

// ─── Task Row ──────────────────────────────────────────────
function TaskRow({ task, groups, teamMembers, canEdit, onTaskClick, onToggleComplete, onStatusChange, onAssigneeChange, onDueDateChange, onPriorityChange }) {
    const group = groups.find(g => g.id === task.group_id);
    const isCompleted = task.completed || group?.name === 'Complete';
    const subtaskCount = task.rootSubtasks?.length || 0;

    return (
        <tr className="group border-b border-white/[0.05] hover:bg-white/[0.03] transition-colors">
            {/* Checkbox + Name */}
            <td className="py-2.5 px-4 font-sans">
                <div className="flex items-center gap-3">
                    <button
                        onClick={(e) => { e.stopPropagation(); if (canEdit) onToggleComplete(task); }}
                        className={cn('flex-shrink-0 transition-colors', isCompleted ? 'text-emerald-400' : 'text-white/20 hover:text-white')}
                    >
                        {isCompleted ? <CheckCircle2 className="h-4.5 w-4.5" /> : <Circle className="h-4.5 w-4.5" />}
                    </button>
                    <span
                        className={cn('text-sm font-semibold cursor-pointer transition-colors truncate max-w-[250px] lg:max-w-[320px]',
                            isCompleted ? 'line-through text-white/30' : 'text-white/90 group-hover:text-white'
                        )}
                        onClick={() => onTaskClick(task)}
                    >
                        {task.name}
                    </span>
                    {subtaskCount > 0 && (
                        <span className="text-[10px] font-bold tracking-wide text-white/40 flex-shrink-0 bg-white/5 px-1.5 py-0.5 rounded-md border border-white/10">{subtaskCount} SUB</span>
                    )}
                </div>
            </td>

            {/* Status */}
            <td className="py-2.5 px-4">
                <StatusCell task={task} groups={groups} canEdit={canEdit} onStatusChange={onStatusChange} />
            </td>

            {/* Assignee */}
            <td className="py-2.5 px-4">
                <AssigneeCell task={task} teamMembers={teamMembers} canEdit={canEdit} onAssigneeChange={onAssigneeChange} />
            </td>

            {/* Due Date */}
            <td className="py-2.5 px-4">
                <DueDateCell task={task} canEdit={canEdit} onDueDateChange={onDueDateChange} />
            </td>

            {/* Priority */}
            <td className="py-2.5 px-4">
                <PriorityCell task={task} canEdit={canEdit} onPriorityChange={onPriorityChange} />
            </td>

            {/* Activity */}
            <td className="py-2.5 px-4">
                <ActivityCell task={task} canEdit={canEdit} onTaskClick={onTaskClick} />
            </td>
        </tr>
    );
}

// ─── Group Header Row ───────────────────────────────────────
function GroupHeaderRow({ group, tasks, canEdit, onAddTask }) {
    const [isAdding, setIsAdding] = useState(false);
    const [newTaskName, setNewTaskName] = useState('');
    const groupTasks = tasks.filter(t => t.group_id === group.id);
    const colors = STATUS_COLORS[group.name] || DEFAULT_STATUS;

    const handleAdd = async () => {
        if (!newTaskName.trim()) return;
        await onAddTask({ name: newTaskName.trim(), group_id: group.id });
        setNewTaskName('');
        setIsAdding(false);
    };

    return (
        <>
            {/* Group Header */}
            <tr className={cn("border-b border-t border-white/[0.08] transition-colors", colors.bg.replace('border', '').trim())}>
                <td colSpan={6} className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                        <span className={cn('w-2.5 h-2.5 rounded-full shadow-sm', colors.dot)} />
                        <span className="text-[13px] font-bold text-white tracking-wide uppercase">{group.name}</span>
                        <span className="text-[10px] bg-white/10 text-white/70 font-bold px-1.5 py-0.5 rounded-md border border-white/10 shadow-sm">{groupTasks.length}</span>
                        {canEdit && (
                            <button
                                onClick={() => setIsAdding(true)}
                                className="ml-auto p-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-white/50 hover:text-white"
                            >
                                <Plus className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>
                </td>
            </tr>

            {/* Inline add */}
            {isAdding && (
                <tr className="bg-indigo-500/5">
                    <td colSpan={6} className="px-4 py-3 border-b border-white/[0.05]">
                        <div className="flex items-center gap-3">
                            <Circle className="h-4.5 w-4.5 text-indigo-400/50 flex-shrink-0" />
                            <input
                                type="text"
                                value={newTaskName}
                                onChange={(e) => setNewTaskName(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleAdd();
                                    if (e.key === 'Escape') { setIsAdding(false); setNewTaskName(''); }
                                }}
                                placeholder="Task name..."
                                className="flex-1 text-sm font-medium border-0 outline-none bg-transparent text-white placeholder:text-white/30"
                                autoFocus
                            />
                            <div className="flex items-center gap-2">
                                <Button size="sm" onClick={handleAdd} className="h-7 text-xs px-4 bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 font-bold">Add Task</Button>
                                <Button variant="ghost" size="sm" onClick={() => { setIsAdding(false); setNewTaskName(''); }} className="h-7 text-xs px-3 text-white/50 hover:text-white hover:bg-white/10 font-bold border border-white/10">Cancel</Button>
                            </div>
                        </div>
                    </td>
                </tr>
            )}

            {/* Add task row (Empty State) */}
            {canEdit && !isAdding && groupTasks.length === 0 && (
                <tr className="border-b border-white/[0.05]">
                    <td colSpan={6} className="px-4 py-3">
                        <button
                            onClick={() => setIsAdding(true)}
                            className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-white/30 hover:text-white bg-white/[0.02] hover:bg-white/[0.05] border border-transparent hover:border-white/10 rounded-lg transition-all w-full"
                        >
                            <Plus className="h-3.5 w-3.5" /> Add new task
                        </button>
                    </td>
                </tr>
            )}
        </>
    );
}

// ─── Main List View ────────────────────────────────────────
export default function ClickUpTaskList({
    tasks,
    groups,
    teamMembers,
    canEdit,
    onTaskClick,
    onToggleComplete,
    onAddTask,
    onUpdateTask,
    onStatusChange,
    onAssigneeChange,
    onDueDateChange,
    onPriorityChange,
    projectId,
}) {
    const handleStatusChange = async (taskId, newGroupId) => {
        // Use parent handler if available, otherwise use internal logic
        if (onStatusChange) {
            return onStatusChange(taskId, newGroupId);
        }

        const group = groups.find(g => g.id === newGroupId);
        const isComplete = group?.name === 'Complete';
        onUpdateTask?.({ id: taskId, group_id: newGroupId, completed: isComplete });
        try {
            await axios.patch(`/api/workspaces/${projectId}/tasks/${taskId}`, { group_id: newGroupId, completed: isComplete }, { headers: { 'Accept': 'application/json' } });
        } catch (e) { console.error('Failed to update status:', e); }
    };

    const handleAssigneeChange = async (taskId, userId) => {
        // Use parent handler if available, otherwise use internal logic
        if (onAssigneeChange) {
            return onAssigneeChange(taskId, userId);
        }

        const member = (teamMembers || []).find(m => m.id === userId);

        // Optimistic update
        onUpdateTask?.({
            id: taskId,
            assigned_to_user_id: userId,
            assigned_to_user: member || null,
            assignedToUser: member || null
        });

        try {
            const response = await axios.patch(`/api/workspaces/${projectId}/tasks/${taskId}`, {
                assigned_to_user_id: userId
            }, {
                headers: { 'Accept': 'application/json' }
            });

            // Update with server response if available
            if (response.data?.task) {
                onUpdateTask?.(response.data.task);
            }
        } catch (e) {
            console.error('Failed to update assignee:', e.response?.data || e.message);
            if (e.response?.status === 403) {
                alert(e.response?.data?.message || 'You do not have permission to reassign this task.');
            }
        }
    };

    const handleDueDateChange = async (taskId, date) => {
        // Use parent handler if available, otherwise use internal logic
        if (onDueDateChange) {
            return onDueDateChange(taskId, date);
        }

        onUpdateTask?.({ id: taskId, due_on: date });
        try {
            await axios.patch(`/api/workspaces/${projectId}/tasks/${taskId}`, { due_on: date }, { headers: { 'Accept': 'application/json' } });
        } catch (e) { console.error('Failed to update due date:', e); }
    };

    const handlePriorityChange = async (taskId, priority) => {
        // Use parent handler if available, otherwise use internal logic
        if (onPriorityChange) {
            return onPriorityChange(taskId, priority);
        }

        onUpdateTask?.({ id: taskId, priority });
        try {
            await axios.patch(`/api/workspaces/${projectId}/tasks/${taskId}`, { priority }, { headers: { 'Accept': 'application/json' } });
        } catch (e) { console.error('Failed to update priority:', e); }
    };

    return (
        <div className="bg-[#0f172a]/40 backdrop-blur-xl rounded-2xl border border-white/[0.08] shadow-[0_8px_30px_rgba(0,0,0,0.5)] overflow-hidden">
            {/* Table Header */}
            <div className="overflow-x-auto">
                <table className="w-full min-w-[800px] border-collapse">
                    <thead>
                        <tr className="border-b border-white/[0.08] bg-white/[0.02]">
                            <th className="text-left text-[10px] font-bold text-white/40 uppercase tracking-widest px-5 py-3 w-[35%]">Task Name</th>
                            <th className="text-left text-[10px] font-bold text-white/40 uppercase tracking-widest px-4 py-3 w-[15%]">Status</th>
                            <th className="text-left text-[10px] font-bold text-white/40 uppercase tracking-widest px-4 py-3 w-[15%]">Assignee</th>
                            <th className="text-left text-[10px] font-bold text-white/40 uppercase tracking-widest px-4 py-3 w-[12%]">Due Date</th>
                            <th className="text-left text-[10px] font-bold text-white/40 uppercase tracking-widest px-4 py-3 w-[11%]">Priority</th>
                            <th className="text-left text-[10px] font-bold text-white/40 uppercase tracking-widest px-4 py-3 w-[12%]">Activity</th>
                        </tr>
                    </thead>
                    <tbody>
                        {groups.map((group, index) => {
                            const groupTasks = tasks.filter(t => t.group_id === group.id);
                            // Hide group header if it's the very first row and is To Do, mostly aesthetic but keeps it clean
                            return (
                                <React.Fragment key={group.id}>
                                    <GroupHeaderRow
                                        group={group}
                                        tasks={tasks}
                                        canEdit={canEdit}
                                        onAddTask={onAddTask}
                                    />
                                    {groupTasks.map(task => (
                                        <TaskRow
                                            key={task.id}
                                            task={task}
                                            groups={groups}
                                            teamMembers={teamMembers}
                                            canEdit={canEdit}
                                            onTaskClick={onTaskClick}
                                            onToggleComplete={onToggleComplete}
                                            onStatusChange={handleStatusChange}
                                            onAssigneeChange={handleAssigneeChange}
                                            onDueDateChange={handleDueDateChange}
                                            onPriorityChange={handlePriorityChange}
                                        />
                                    ))}
                                </React.Fragment>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Empty state */}
            {tasks.length === 0 && (
                <div className="text-center py-16 bg-white/[0.01]">
                    <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4">
                        <CheckCircle2 className="h-6 w-6 text-white/20" />
                    </div>
                    <p className="text-sm font-bold text-white/40 uppercase tracking-widest">No tasks yet</p>
                    <p className="text-xs text-white/20 mt-1.5 font-medium">Create a task to get started.</p>
                </div>
            )}
        </div>
    );
}
