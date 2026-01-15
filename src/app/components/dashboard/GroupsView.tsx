import React, { useState } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useApp } from '@/app/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Users, Edit, Trash2, DollarSign, TrendingUp } from 'lucide-react';
import { EditGroupDialog } from '../groups/EditGroupDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/app/components/ui/alert-dialog';
import { toast } from 'sonner';

export const GroupsView = () => {
  const { user } = useAuth();
  const { groups, expenses, deleteGroup, getGroupBalances } = useApp();
  const [editingGroup, setEditingGroup] = useState<string | null>(null);
  const [deletingGroup, setDeletingGroup] = useState<string | null>(null);

  const handleDelete = (groupId: string) => {
    deleteGroup(groupId);
    toast.success('Group deleted successfully');
    setDeletingGroup(null);
  };

  const getGroupStats = (groupId: string) => {
    const groupExpenses = expenses.filter(e => e.groupId === groupId);
    const totalSpent = groupExpenses.reduce((sum, e) => sum + e.amount, 0);
    const userSpent = groupExpenses.filter(e => e.payerId === user?.id).reduce((sum, e) => sum + e.amount, 0);
    const balances = getGroupBalances(groupId);
    
    let userBalance = 0;
    balances.forEach(b => {
      if (b.from === user?.id) userBalance -= b.amount;
      if (b.to === user?.id) userBalance += b.amount;
    });

    return { totalSpent, userSpent, userBalance, expenseCount: groupExpenses.length };
  };

  if (groups.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No groups yet</h3>
            <p className="text-gray-600 mb-4">Create your first group to start splitting expenses</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {groups.map((group) => {
          const stats = getGroupStats(group.id);
          
          return (
            <Card key={group.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl">{group.name}</CardTitle>
                    <CardDescription className="mt-1">
                      {group.participants.length + 1} members
                    </CardDescription>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setEditingGroup(group.id)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeletingGroup(group.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Participants */}
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="gap-1">
                    <div className="w-2 h-2 rounded-full bg-emerald-600" />
                    You
                  </Badge>
                  {group.participants.map((participant) => (
                    <Badge key={participant.id} variant="secondary" className="gap-1">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: participant.color || '#666' }}
                      />
                      {participant.name}
                    </Badge>
                  ))}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 pt-3 border-t">
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Total Spent</p>
                    <p className="text-lg font-semibold text-gray-900">
                      ${stats.totalSpent.toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {stats.expenseCount} expenses
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Your Balance</p>
                    <p className={`text-lg font-semibold ${stats.userBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {stats.userBalance >= 0 ? '+' : '-'}${Math.abs(stats.userBalance).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500">
                      You paid ${stats.userSpent.toFixed(2)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Edit Dialog */}
      {editingGroup && (
        <EditGroupDialog
          groupId={editingGroup}
          open={!!editingGroup}
          onOpenChange={(open) => !open && setEditingGroup(null)}
        />
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingGroup} onOpenChange={(open) => !open && setDeletingGroup(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Group</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this group? All associated expenses will also be deleted. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingGroup && handleDelete(deletingGroup)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
