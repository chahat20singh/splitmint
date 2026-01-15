import React, { useState, useEffect } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useApp } from '@/app/context/AppContext';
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
import { Textarea } from '@/app/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/app/components/ui/radio-group';
import { Checkbox } from '@/app/components/ui/checkbox';
import { toast } from 'sonner';

interface EditExpenseDialogProps {
  expenseId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EditExpenseDialog = ({ expenseId, open, onOpenChange }: EditExpenseDialogProps) => {
  const { user } = useAuth();
  const { groups, expenses, updateExpense } = useApp();
  
  const expense = expenses.find(e => e.id === expenseId);
  
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [groupId, setGroupId] = useState('');
  const [payerId, setPayerId] = useState('');
  const [splitMode, setSplitMode] = useState<'equal' | 'custom' | 'percentage'>('equal');
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
  const [customSplits, setCustomSplits] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (expense) {
      setAmount(expense.amount.toString());
      setDescription(expense.description);
      setDate(expense.date);
      setGroupId(expense.groupId);
      setPayerId(expense.payerId);
      setSplitMode(expense.splitMode);
      setSelectedParticipants(expense.splits.map(s => s.participantId));
      
      const splits: { [key: string]: string } = {};
      expense.splits.forEach(split => {
        if (split.amount !== undefined) {
          splits[split.participantId] = split.amount.toString();
        } else if (split.percentage !== undefined) {
          splits[split.participantId] = split.percentage.toString();
        }
      });
      setCustomSplits(splits);
    }
  }, [expense]);

  const selectedGroup = groups.find(g => g.id === groupId);
  const allParticipants = selectedGroup 
    ? [{ id: user!.id, name: 'You' }, ...selectedGroup.participants]
    : [];

  const handleParticipantToggle = (participantId: string) => {
    if (selectedParticipants.includes(participantId)) {
      setSelectedParticipants(selectedParticipants.filter(id => id !== participantId));
    } else {
      setSelectedParticipants([...selectedParticipants, participantId]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (!description.trim()) {
      toast.error('Please enter a description');
      return;
    }

    if (selectedParticipants.length === 0) {
      toast.error('Please select at least one participant');
      return;
    }

    // Validate custom splits
    if (splitMode === 'custom') {
      const total = selectedParticipants.reduce((sum, id) => {
        return sum + (parseFloat(customSplits[id] || '0'));
      }, 0);
      
      if (Math.abs(total - parseFloat(amount)) > 0.01) {
        toast.error('Custom split amounts must equal the total amount');
        return;
      }
    }

    if (splitMode === 'percentage') {
      const total = selectedParticipants.reduce((sum, id) => {
        return sum + (parseFloat(customSplits[id] || '0'));
      }, 0);
      
      if (Math.abs(total - 100) > 0.01) {
        toast.error('Percentages must add up to 100%');
        return;
      }
    }

    const splits = selectedParticipants.map(id => {
      if (splitMode === 'equal') {
        return { participantId: id };
      } else if (splitMode === 'custom') {
        return { participantId: id, amount: parseFloat(customSplits[id] || '0') };
      } else {
        return { participantId: id, percentage: parseFloat(customSplits[id] || '0') };
      }
    });

    updateExpense(expenseId, {
      amount: parseFloat(amount),
      description,
      date,
      payerId,
      splitMode,
      splits,
    });

    toast.success('Expense updated successfully!');
    onOpenChange(false);
  };

  if (!expense) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Expense</DialogTitle>
          <DialogDescription>
            Update expense details and split configuration
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount ($)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="What was this expense for?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          {selectedGroup && (
            <>
              <div className="space-y-2">
                <Label htmlFor="payer">Paid By</Label>
                <Select value={payerId} onValueChange={setPayerId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={user!.id}>You</SelectItem>
                    {selectedGroup.participants.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Split Mode</Label>
                <RadioGroup value={splitMode} onValueChange={(value: any) => {
                  setSplitMode(value);
                  setCustomSplits({});
                }}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="equal" id="equal" />
                    <Label htmlFor="equal" className="font-normal">Equal Split</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="custom" id="custom" />
                    <Label htmlFor="custom" className="font-normal">Custom Amount</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="percentage" id="percentage" />
                    <Label htmlFor="percentage" className="font-normal">Percentage</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label>Split Between</Label>
                <div className="space-y-2 border rounded-lg p-3">
                  {allParticipants.map((participant) => (
                    <div key={participant.id} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id={`participant-${participant.id}`}
                          checked={selectedParticipants.includes(participant.id)}
                          onCheckedChange={() => handleParticipantToggle(participant.id)}
                        />
                        <Label
                          htmlFor={`participant-${participant.id}`}
                          className="flex-1 font-normal cursor-pointer"
                        >
                          {participant.name}
                        </Label>
                        
                        {selectedParticipants.includes(participant.id) && splitMode !== 'equal' && (
                          <Input
                            type="number"
                            step="0.01"
                            placeholder={splitMode === 'percentage' ? '%' : '$'}
                            value={customSplits[participant.id] || ''}
                            onChange={(e) => setCustomSplits({
                              ...customSplits,
                              [participant.id]: e.target.value
                            })}
                            className="w-24 h-8"
                          />
                        )}
                      </div>
                      
                      {selectedParticipants.includes(participant.id) && splitMode === 'equal' && amount && (
                        <p className="text-sm text-gray-600 ml-6">
                          ${(parseFloat(amount) / selectedParticipants.length).toFixed(2)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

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
              Update Expense
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
