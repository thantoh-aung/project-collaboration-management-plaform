import React, { useState } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { CheckCircle2, Circle, MessageSquare, Paperclip, Calendar, ChevronDown, ChevronRight, GripVertical } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function ClickUpTaskCard({
    task,
    onClick,
    onToggleComplete,
    canEdit = true,
    groupColor = 'To Do',
    isDragging = false
}) {
    const isCompleted = task.completed || groupColor === 'Complete';
    const commentCount = task.comments_count || task.comments?.length || 0;
    const attachmentCount = task.attachments_count || task.attachments?.length || 0;
    const subtaskCount = task.rootSubtasks?.length || 0;
    const completedSubtasks = task.rootSubtasks?.filter(s => s.completed)?.length || 0;

    const getStatusColor = () => {
        switch (groupColor) {
            case 'In Progress': return 'text-indigo-500 hover:text-indigo-600';
            case 'Complete': return 'text-emerald-500 hover:text-emerald-600';
            default: return 'text-gray-400 hover:text-gray-600';
        }
    };

    const getCompletedColor = () => 'text-emerald-500';

    return (
        <motion.div
            animate={{
                scale: isDragging ? 1.03 : 1,
                rotate: isDragging ? 1.5 : 0,
                opacity: isDragging ? 0.95 : 1,
            }}
            transition={{
                scale: { type: "spring", stiffness: 500, damping: 30 },
                rotate: { duration: 0.15 },
                opacity: { duration: 0.1 }
            }}
            className={cn(
                'group bg-white/[0.03] backdrop-blur-md border border-white/[0.06] rounded-xl p-3 cursor-pointer transition-[border-color,box-shadow,background-color] duration-300',
                'hover:border-indigo-500/30 hover:shadow-[0_4px_20px_rgba(99,102,241,0.1)] hover:bg-white/[0.05]',
                isDragging && 'shadow-2xl shadow-indigo-500/20 border-indigo-500/50 bg-white/[0.08] opacity-95 relative',
                isCompleted && 'opacity-60'
            )}
            onClick={() => onClick(task)}
        >
            {/* Row 1: Status icon + Task name */}
            <div className="flex items-start gap-2.5">
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        if (canEdit) onToggleComplete?.(task);
                    }}
                    className={cn('flex-shrink-0 mt-0.5 transition-colors', isCompleted ? 'text-emerald-400' : 'text-white/30 hover:text-white')}
                >
                    {isCompleted ? (
                        <CheckCircle2 className="h-4.5 w-4.5" />
                    ) : (
                        <Circle className="h-4.5 w-4.5" />
                    )}
                </button>
                <span className={cn(
                    'flex-1 text-sm font-semibold leading-snug',
                    isCompleted ? 'line-through text-white/40' : 'text-white/90 group-hover:text-white transition-colors'
                )}>
                    {task.name}
                </span>
            </div>

            {/* Row 2: Meta icons */}
            < div className="flex items-center gap-3 mt-3 ml-7" >
                {/* Assignee */}
                {
                    task.assigned_to_user && (
                        <div className="flex items-center gap-1" title={task.assigned_to_user.name}>
                            <Avatar className="h-5.5 w-5.5 border border-white/10 shadow-sm">
                                <AvatarFallback className="text-[10px] bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">
                                    {task.assigned_to_user.name?.charAt(0)?.toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                    )
                }

                {/* Due date */}
                {
                    task.due_on && (
                        <div className={cn(
                            "flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-md",
                            isCompleted ? "text-white/30 bg-white/5" : "text-indigo-300 bg-indigo-500/10 border border-indigo-500/20"
                        )} title={new Date(task.due_on).toLocaleDateString()}>
                            <Calendar className="h-3 w-3" />
                            <span>{new Date(task.due_on).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                        </div>
                    )
                }

                {/* Comment count */}
                {
                    commentCount > 0 && (
                        <div className="flex items-center gap-1 text-[11px] font-bold text-white/40">
                            <MessageSquare className="h-3 w-3" />
                            <span>{commentCount}</span>
                        </div>
                    )
                }

                {/* Attachment count */}
                {
                    attachmentCount > 0 && (
                        <div className="flex items-center gap-1 text-[11px] font-bold text-white/40">
                            <Paperclip className="h-3 w-3" />
                            <span>{attachmentCount}</span>
                        </div>
                    )
                }

                {/* Subtask progress */}
                {
                    subtaskCount > 0 && (
                        <div className="flex items-center gap-1 text-[11px] font-bold text-white/40">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>{completedSubtasks}/{subtaskCount}</span>
                        </div>
                    )
                }
            </div>
        </motion.div>
    );
}
