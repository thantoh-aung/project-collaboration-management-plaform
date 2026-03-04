import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Plus, MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import ClickUpTaskCard from './ClickUpTaskCard';

const GROUP_COLORS = {
    'To Do': {
        dot: 'bg-slate-400',
        badge: 'bg-white/10 text-white/70 border border-white/10',
        border: 'border-t-slate-500',
        addBtn: 'text-white/40 hover:text-white',
        headerBg: 'from-white/[0.04] to-transparent',
    },
    'In Progress': {
        dot: 'bg-indigo-400',
        badge: 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30',
        border: 'border-t-indigo-500',
        addBtn: 'text-indigo-400/70 hover:text-indigo-300',
        headerBg: 'from-indigo-500/[0.05] to-transparent',
    },
    'Complete': {
        dot: 'bg-emerald-400',
        badge: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
        border: 'border-t-emerald-500',
        addBtn: 'text-emerald-400/70 hover:text-emerald-300',
        headerBg: 'from-emerald-500/[0.05] to-transparent',
    },
};

const DEFAULT_COLOR = {
    dot: 'bg-purple-400',
    badge: 'bg-purple-500/20 text-purple-300 border border-purple-500/30',
    border: 'border-t-purple-500',
    addBtn: 'text-purple-400/70 hover:text-purple-300',
    headerBg: 'from-purple-500/[0.05] to-transparent',
};

export default function ClickUpTaskGroup({
    group,
    tasks,
    onTaskClick,
    onAddTask,
    onToggleTaskComplete,
    onRenameGroup,
    onDeleteGroup,
    canEdit = true,
    teamMembers = [],
    isDragging = false
}) {
    const [isAddingTask, setIsAddingTask] = useState(false);
    const [newTaskName, setNewTaskName] = useState('');
    const [isRenaming, setIsRenaming] = useState(false);
    const [renameValue, setRenameValue] = useState(group.name);
    const [isDeleting, setIsDeleting] = useState(false);

    // Check if this is a system group
    const isSystemGroup = group.type === 'system';

    const colors = GROUP_COLORS[group.name] || DEFAULT_COLOR;
    const groupTasks = tasks.filter(task => {
        // Handle both possible field names for group ID
        const taskId = task.group_id || task.task_group_id;
        return taskId === group.id;
    });

    const handleAddTask = async () => {
        if (!newTaskName.trim()) return;
        try {
            await onAddTask({
                name: newTaskName.trim(),
                group_id: group.id
            });
            setNewTaskName('');
            setIsAddingTask(false);
        } catch (error) {
            console.error('Failed to add task:', error);
        }
    };

    const handleRename = async () => {
        if (!renameValue.trim() || renameValue === group.name) {
            setIsRenaming(false);
            setRenameValue(group.name);
            return;
        }
        try {
            await onRenameGroup?.(group.id, renameValue.trim());
            setIsRenaming(false);
        } catch (error) {
            console.error('Failed to rename group:', error);
            setRenameValue(group.name);
            setIsRenaming(false);
        }
    };

    const handleDelete = async () => {
        try {
            await onDeleteGroup?.(group.id);
            setIsDeleting(false);
        } catch (error) {
            console.error('Failed to delete group:', error);
            setIsDeleting(false);
        }
    };

    return (
        <div
            className={cn(
                'flex flex-col bg-white/[0.02] backdrop-blur-xl rounded-xl border border-white/[0.06] border-t-2 shadow-[0_8px_30px_rgba(0,0,0,1)] hover:shadow-[0_8px_40px_rgba(0,0,0,1)] transition-shadow duration-300',
                colors.border,
                isDragging ? 'z-50 relative' : ''
            )}
        >
            {/* Header */}
            <div className={cn('flex items-center justify-between px-3 py-3 bg-gradient-to-br rounded-t-xl', colors.headerBg)}>
                <div className="flex items-center gap-2">
                    <span className={cn('w-2 h-2 rounded-full shadow-sm', colors.dot)} />
                    <h3 className="text-sm font-bold text-white tracking-wide">{group.name}</h3>
                    <span className={cn('text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm', colors.badge)}>
                        {groupTasks.length}
                    </span>
                </div>
                <div className="flex items-center gap-1">
                    {canEdit && (
                        <button
                            onClick={() => setIsAddingTask(true)}
                            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/40 hover:text-white"
                        >
                            <Plus className="h-3.5 w-3.5" />
                        </button>
                    )}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/40 hover:text-white">
                                <MoreHorizontal className="h-3.5 w-3.5" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40 bg-[#1e293b] border-white/10 text-white shadow-xl">
                            {!isSystemGroup && (
                                <DropdownMenuItem className="text-xs hover:bg-white/5 focus:bg-white/5 cursor-pointer" onClick={() => setIsRenaming(true)}>
                                    <Edit className="h-3.5 w-3.5 mr-2 text-indigo-400" />
                                    Rename
                                </DropdownMenuItem>
                            )}
                            {!isSystemGroup && (
                                <DropdownMenuItem className="text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 focus:bg-red-500/10 cursor-pointer" onClick={() => setIsDeleting(true)}>
                                    <Trash2 className="h-3.5 w-3.5 mr-2" />
                                    Delete
                                </DropdownMenuItem>
                            )}
                            {isSystemGroup && (
                                <div className="px-2 py-2 text-xs text-white/40 text-center font-medium">
                                    System group
                                </div>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Inline add task form */}
            {isAddingTask && (
                <div className="mx-3 mb-2 p-3 bg-white/[0.03] backdrop-blur-md border border-indigo-500/30 rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.15)] animate-in fade-in slide-in-from-top-2">
                    <input
                        type="text"
                        value={newTaskName}
                        onChange={(e) => setNewTaskName(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') handleAddTask();
                            else if (e.key === 'Escape') { setIsAddingTask(false); setNewTaskName(''); }
                        }}
                        placeholder="Task name..."
                        className="w-full px-2 py-1.5 text-sm border-0 outline-none bg-transparent text-white placeholder:text-white/30 focus:ring-0"
                        autoFocus
                    />
                    <div className="flex gap-2 mt-3">
                        <Button size="sm" onClick={handleAddTask} className="text-xs h-7 px-4 bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]">Add</Button>
                        <Button variant="ghost" size="sm" onClick={() => { setIsAddingTask(false); setNewTaskName(''); }} className="text-xs h-7 px-4 text-white/40 hover:text-white hover:bg-white/10">Cancel</Button>
                    </div>
                </div>
            )}

            {/* Task list - conditional drag/drop */}
            {canEdit ? (
                <Droppable droppableId={group.id.toString()}>
                    {(provided, snapshot) => (
                        <div
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                            className={cn(
                                'flex-1 px-3 pb-2 space-y-2.5 min-h-[120px] transition-all duration-300 rounded-b-xl relative',
                                snapshot.isDraggingOver ? 'bg-indigo-500/[0.08]' : 'bg-transparent'
                            )}
                        >
                            {/* Target Highlight Overlay */}
                            <AnimatePresence>
                                {snapshot.isDraggingOver && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute inset-0 border-2 border-indigo-500/40 rounded-b-xl pointer-events-none z-0 shadow-[inset_0_0_20px_rgba(99,102,241,0.1)]"
                                    />
                                )}
                            </AnimatePresence>

                            <div className="relative z-10 space-y-2.5">
                                {groupTasks.map((task, index) => (
                                    <Draggable key={task.id.toString()} draggableId={task.id.toString()} index={index}>
                                        {(dragProvided, dragSnapshot) => (
                                            <div
                                                ref={dragProvided.innerRef}
                                                {...dragProvided.draggableProps}
                                                {...dragProvided.dragHandleProps}
                                                style={{
                                                    ...dragProvided.draggableProps.style,
                                                    userSelect: 'none',
                                                }}
                                            >
                                                <ClickUpTaskCard
                                                    task={task}
                                                    onClick={onTaskClick}
                                                    onToggleComplete={onToggleTaskComplete}
                                                    canEdit={canEdit}
                                                    groupColor={group.name}
                                                    isDragging={dragSnapshot.isDragging}
                                                />
                                            </div>
                                        )}
                                    </Draggable>
                                ))}
                            </div>
                            {provided.placeholder}

                            {/* Empty state */}
                            {groupTasks.length === 0 && !isAddingTask && !snapshot.isDraggingOver && (
                                <div className="text-center py-8">
                                    <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-2">
                                        <Plus className="h-4 w-4 text-white/20" />
                                    </div>
                                    <p className="text-[11px] font-medium text-white/30 uppercase tracking-widest">No tasks</p>
                                </div>
                            )}
                        </div>
                    )}
                </Droppable>
            ) : (
                <div className="flex-1 px-3 pb-2 space-y-2.5 min-h-[120px] rounded-b-xl">
                    {groupTasks.map((task) => (
                        <ClickUpTaskCard
                            key={task.id}
                            task={task}
                            onClick={onTaskClick}
                            onToggleComplete={onToggleTaskComplete}
                            canEdit={canEdit}
                            groupColor={group.name}
                            isDragging={false}
                        />
                    ))}
                </div>
            )}

            {/* Add Task button at bottom */}
            {canEdit && !isAddingTask && (
                <div className="px-3 pb-3">
                    <button
                        onClick={() => setIsAddingTask(true)}
                        className={cn(
                            'flex items-center justify-center gap-1.5 w-full py-2 text-xs font-bold transition-all rounded-lg bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.05] hover:border-white/[0.1]',
                            colors.addBtn
                        )}
                    >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Task</span>
                    </button>
                </div>
            )}

            {/* Rename Dialog */}
            {isRenaming && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50">
                    <div className="bg-[#1e293b] rounded-2xl p-6 w-80 shadow-2xl shadow-indigo-500/20 border border-white/10 animate-in zoom-in-95 duration-200">
                        <h3 className="text-base font-bold text-white mb-4">Rename Group</h3>
                        <input
                            type="text"
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleRename();
                                else if (e.key === 'Escape') {
                                    setIsRenaming(false);
                                    setRenameValue(group.name);
                                }
                            }}
                            className="w-full px-4 py-2 text-sm bg-white/5 border border-white/10 text-white rounded-xl focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all font-medium"
                            autoFocus
                        />
                        <div className="flex items-center gap-3 mt-5">
                            <Button size="sm" onClick={handleRename} className="flex-1 text-xs bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 border-0 font-bold h-9 rounded-xl">Save Changes</Button>
                            <Button variant="ghost" size="sm" onClick={() => {
                                setIsRenaming(false);
                                setRenameValue(group.name);
                            }} className="flex-1 text-xs bg-white/5 hover:bg-white/10 text-white/70 hover:text-white font-bold h-9 rounded-xl">Cancel</Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Dialog */}
            {isDeleting && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50">
                    <div className="bg-[#1e293b] rounded-2xl p-6 w-80 shadow-2xl shadow-red-500/20 border border-white/10 animate-in zoom-in-95 duration-200">
                        <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center mb-4 border border-red-500/30">
                            <Trash2 className="h-6 w-6 text-red-500" />
                        </div>
                        <h3 className="text-base font-bold text-white mb-2">Delete Group?</h3>
                        <p className="text-sm text-white/50 mb-6 font-medium leading-relaxed">
                            Are you sure you want to delete <span className="text-white">"{group.name}"</span>? All tasks will be moved to "To Do".
                        </p>
                        <div className="flex items-center gap-3">
                            <Button size="sm" onClick={handleDelete} className="flex-1 text-xs bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-500/25 border-0 font-bold h-9 rounded-xl">Delete Group</Button>
                            <Button variant="ghost" size="sm" onClick={() => setIsDeleting(false)} className="flex-1 text-xs bg-white/5 hover:bg-white/10 text-white/70 hover:text-white font-bold h-9 rounded-xl">Cancel</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
