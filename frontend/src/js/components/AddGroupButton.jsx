import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AddGroupButton({ onAddGroup, canEdit = true }) {
    const [isAdding, setIsAdding] = useState(false);
    const [groupName, setGroupName] = useState('');

    const handleAddGroup = async () => {
        if (!groupName.trim()) return;

        try {
            await onAddGroup({ name: groupName.trim() });
            setGroupName('');
            setIsAdding(false);
        } catch (error) {
            console.error('Failed to add group:', error);
        }
    };

    if (!canEdit) {
        return null;
    }

    if (isAdding) {
        return (
            <Card className="w-full border-2 border-dashed border-white/10 bg-[#0f172a]/50 text-white">
                <CardContent className="p-3">
                    <div className="flex items-center gap-2 mb-3">
                        <Plus className="h-4 w-4 text-white/50" />
                        <h3 className="font-semibold text-sm text-white/90">New Group</h3>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setIsAdding(false);
                                setGroupName('');
                            }}
                            className="ml-auto h-6 w-6 p-0 text-white/50 hover:text-white hover:bg-white/10"
                        >
                            <X className="h-3 w-3" />
                        </Button>
                    </div>

                    <Input
                        value={groupName}
                        onChange={(e) => setGroupName(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                handleAddGroup();
                            } else if (e.key === 'Escape') {
                                setIsAdding(false);
                                setGroupName('');
                            }
                        }}
                        placeholder="Group name..."
                        className="mb-2 bg-white/5 border-white/10 text-white placeholder:text-white/40 focus-visible:ring-indigo-500/50"
                        autoFocus
                    />

                    <div className="flex gap-2">
                        <Button
                            size="sm"
                            onClick={handleAddGroup}
                            className="text-xs bg-indigo-500 hover:bg-indigo-600 text-white"
                            disabled={!groupName.trim()}
                        >
                            Create
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                setIsAdding(false);
                                setGroupName('');
                            }}
                            className="text-xs border-white/10 bg-transparent text-white/70 hover:bg-white/10 hover:text-white"
                        >
                            Cancel
                        </Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card
            className="w-full border-2 border-dashed border-white/10 bg-white/5 cursor-pointer hover:border-indigo-500/30 hover:bg-white/10 transition-all duration-200 group"
            onClick={() => setIsAdding(true)}
        >
            <CardContent className="p-8 text-center h-full flex flex-col items-center justify-center min-h-[140px]">
                <Plus className="h-6 w-6 text-white/40 group-hover:text-indigo-400 group-hover:scale-110 transition-all duration-200 mb-2" />
                <p className="text-sm font-medium text-white/50 group-hover:text-white/80 transition-colors">Add Group</p>
            </CardContent>
        </Card>
    );
}
