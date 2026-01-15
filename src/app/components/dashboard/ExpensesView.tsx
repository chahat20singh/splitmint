import React, { useState, useMemo } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useApp, Expense } from '@/app/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Badge } from '@/app/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Receipt, Edit, Trash2, Search, Filter, Calendar, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import { EditExpenseDialog } from '../expenses/EditExpenseDialog';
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

export const ExpensesView = () => {
  const { user } = useAuth();
  const { groups, expenses, deleteExpense } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGroup, setFilterGroup] = useState<string>('all');
  const [filterPayer, setFilterPayer] = useState<string>('all');
  const [editingExpense, setEditingExpense] = useState<string | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<string | null>(null);

  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      // Search filter
      if (searchQuery && !expense.description.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }

      // Group filter
      if (filterGroup !== 'all' && expense.groupId !== filterGroup) {
        return false;
      }

      // Payer filter
      if (filterPayer === 'me' && expense.payerId !== user?.id) {
        return false;
      } else if (filterPayer === 'others' && expense.payerId === user?.id) {
        return false;
      }

      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, searchQuery, filterGroup, filterPayer, user]);

  const getGroupName = (groupId: string) => {
    return groups.find(g => g.id === groupId)?.name || 'Unknown Group';
  };

  const getPayerName = (payerId: string) => {
    if (payerId === user?.id) return 'You';
    
    for (const group of groups) {
      const participant = group.participants.find(p => p.id === payerId);
      if (participant) return participant.name;
    }
    
    return 'Unknown';
  };

  const getSplitDescription = (expense: Expense) => {
    if (expense.splitMode === 'equal') {
      return `Split equally among ${expense.splits.length} people`;
    } else if (expense.splitMode === 'custom') {
      return 'Custom split';
    } else {
      return 'Percentage split';
    }
  };

  const handleDelete = (expenseId: string) => {
    deleteExpense(expenseId);
    toast.success('Expense deleted successfully');
    setDeletingExpense(null);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search expenses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex gap-2">
              <Select value={filterGroup} onValueChange={setFilterGroup}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All Groups" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Groups</SelectItem>
                  {groups.map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      {group.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filterPayer} onValueChange={setFilterPayer}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="All Payers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Payers</SelectItem>
                  <SelectItem value="me">Paid by Me</SelectItem>
                  <SelectItem value="others">Paid by Others</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {filteredExpenses.length === 0 ? (
            <div className="py-12 text-center">
              <Receipt className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {expenses.length === 0 ? 'No expenses yet' : 'No expenses found'}
              </h3>
              <p className="text-gray-600">
                {expenses.length === 0 
                  ? 'Start by adding your first expense'
                  : 'Try adjusting your filters'
                }
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredExpenses.map((expense) => (
                <div
                  key={expense.id}
                  className="p-4 rounded-lg border bg-white hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium text-gray-900 truncate">
                          {expense.description}
                        </h4>
                        <Badge variant="secondary" className="text-xs">
                          {getGroupName(expense.groupId)}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-3 h-3" />
                          <span className="font-semibold text-gray-900">
                            ${expense.amount.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(expense.date), 'MMM dd, yyyy')}
                        </div>
                        <span>Paid by {getPayerName(expense.payerId)}</span>
                        <span className="text-xs text-gray-500">
                          {getSplitDescription(expense)}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-1 flex-shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditingExpense(expense.id)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeletingExpense(expense.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      {editingExpense && (
        <EditExpenseDialog
          expenseId={editingExpense}
          open={!!editingExpense}
          onOpenChange={(open) => !open && setEditingExpense(null)}
        />
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingExpense} onOpenChange={(open) => !open && setDeletingExpense(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Expense</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this expense? This will affect all balances and cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingExpense && handleDelete(deletingExpense)}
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
