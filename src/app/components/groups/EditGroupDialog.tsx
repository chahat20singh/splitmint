import React, { useState, useEffect } from 'react';
import { useApp, Participant } from '@/app/context/AppContext';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Plus, X } from 'lucide-react';
import { toast } from 'sonner';

interface EditGroupDialogProps {
  groupId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16',
  '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9',
  '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
  '#ec4899', '#f43f5e'
];

export const EditGroupDialog = ({ groupId, open, onOpenChange }: EditGroupDialogProps) => {
  const { groups, updateGroup } = useApp();
  const group = groups.find(g => g.id === groupId);
  
  const [groupName, setGroupName] = useState('');
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [newParticipantName, setNewParticipantName] = useState('');

  useEffect(() => {
    if (group) {
      setGroupName(group.name);
      setParticipants([...group.participants]);
    }
  }, [group]);

  const handleAddParticipant = () => {
    if (!newParticipantName.trim()) return;
    
    if (participants.length >= 3) {
      toast.error('Maximum 3 participants allowed per group');
      return;
    }

    const newParticipant: Participant = {
      id: `participant_${Date.now()}`,
      name: newParticipantName,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    };

    setParticipants([...participants, newParticipant]);
    setNewParticipantName('');
  };

  const handleRemoveParticipant = (id: string) => {
    setParticipants(participants.filter(p => p.id !== id));
  };

  const handleUpdateParticipant = (id: string, name: string) => {
    setParticipants(participants.map(p => p.id === id ? { ...p, name } : p));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!groupName.trim()) {
      toast.error('Please enter a group name');
      return;
    }

    if (participants.length === 0) {
      toast.error('Please add at least one participant');
      return;
    }

    updateGroup(groupId, {
      name: groupName,
      participants,
    });

    toast.success('Group updated successfully!');
    onOpenChange(false);
  };

  if (!group) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Group</DialogTitle>
          <DialogDescription>
            Update group name and participants
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="groupName">Group Name</Label>
            <Input
              id="groupName"
              placeholder="e.g., Weekend Trip, Apartment Rent"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Participants ({participants.length}/3)</Label>
            
            {participants.length > 0 && (
              <div className="space-y-2 mb-3">
                {participants.map((participant) => (
                  <div
                    key={participant.id}
                    className="flex items-center gap-2 p-2 rounded-lg bg-gray-50"
                  >
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0"
                      style={{ backgroundColor: participant.color }}
                    >
                      {participant.name.charAt(0).toUpperCase()}
                    </div>
                    <Input
                      value={participant.name}
                      onChange={(e) => handleUpdateParticipant(participant.id, e.target.value)}
                      className="flex-1 h-8"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleRemoveParticipant(participant.id)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <Input
                placeholder="Add new participant"
                value={newParticipantName}
                onChange={(e) => setNewParticipantName(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddParticipant();
                  }
                }}
                disabled={participants.length >= 3}
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddParticipant}
                disabled={participants.length >= 3}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              Update Group
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
