import React, { useState } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useApp } from '@/app/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { 
  Wallet, 
  Users, 
  Receipt, 
  TrendingUp, 
  TrendingDown, 
  LogOut,
  Plus,
  Sparkles,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Database,
} from 'lucide-react';
import { GroupsView } from './GroupsView';
import { ExpensesView } from './ExpensesView';
import { BalancesView } from './BalancesView';
import { MintSense } from './MintSense';
import { CreateGroupDialog } from '../groups/CreateGroupDialog';
import { AddExpenseDialog } from '../expenses/AddExpenseDialog';
import { createDemoData } from '@/app/utils/demoData';
import { toast } from 'sonner';

export const Dashboard = () => {
  const { user, logout } = useAuth();
  const { groups, expenses, getTotalSpent, getTotalOwed, getTotalOwedToUser, addGroup, addExpense } = useApp();
  const [createGroupOpen, setCreateGroupOpen] = useState(false);
  const [addExpenseOpen, setAddExpenseOpen] = useState(false);
  const [showMintSense, setShowMintSense] = useState(false);

  const totalSpent = getTotalSpent();
  const totalOwed = getTotalOwed();
  const totalOwedToUser = getTotalOwedToUser();
  const netBalance = totalOwedToUser - totalOwed;

  const loadDemoData = () => {
    const { demoGroups, demoExpenses } = createDemoData(user!.id);
    
    demoGroups.forEach(group => {
      addGroup({
        name: group.name,
        ownerId: group.ownerId,
        participants: group.participants,
      });
    });
    
    demoExpenses.forEach(expense => {
      addExpense({
        groupId: expense.groupId,
        amount: expense.amount,
        description: expense.description,
        date: expense.date,
        payerId: expense.payerId,
        splitMode: expense.splitMode,
        splits: expense.splits,
        category: expense.category,
      });
    });
    
    toast.success('Demo data loaded! Explore the features.');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">SplitMint</h1>
              <p className="text-xs text-gray-600">Your Gateway to Karbon</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowMintSense(true)}
              className="gap-2"
            >
              <Sparkles className="w-4 h-4" />
              MintSense AI
            </Button>
            {groups.length === 0 && expenses.length === 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={loadDemoData}
                className="gap-2"
              >
                <Database className="w-4 h-4" />
                Load Demo Data
              </Button>
            )}
            <div className="flex items-center gap-2 text-sm">
              <div className="text-right">
                <p className="font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-600">{user?.email}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={logout}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Spent</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    ${totalSpent.toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    {expenses.filter(e => e.payerId === user?.id).length} expenses
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>You Owe</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-red-600">
                    ${totalOwed.toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">To settle</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                  <ArrowUpRight className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Owed to You</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-green-600">
                    ${totalOwedToUser.toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">To receive</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                  <ArrowDownRight className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Net Balance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-2xl font-bold ${netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${Math.abs(netBalance).toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    {netBalance >= 0 ? 'In your favor' : 'You owe'}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-full ${netBalance >= 0 ? 'bg-green-100' : 'bg-red-100'} flex items-center justify-center`}>
                  {netBalance >= 0 ? (
                    <TrendingUp className="w-6 h-6 text-green-600" />
                  ) : (
                    <TrendingDown className="w-6 h-6 text-red-600" />
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-3 mb-6">
          <Button onClick={() => setCreateGroupOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Create Group
          </Button>
          <Button onClick={() => setAddExpenseOpen(true)} variant="outline" className="gap-2">
            <Receipt className="w-4 h-4" />
            Add Expense
          </Button>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="groups" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-auto">
            <TabsTrigger value="groups" className="gap-2">
              <Users className="w-4 h-4" />
              Groups
            </TabsTrigger>
            <TabsTrigger value="expenses" className="gap-2">
              <Receipt className="w-4 h-4" />
              Expenses
            </TabsTrigger>
            <TabsTrigger value="balances" className="gap-2">
              <Wallet className="w-4 h-4" />
              Balances
            </TabsTrigger>
          </TabsList>

          <TabsContent value="groups" className="space-y-4">
            <GroupsView />
          </TabsContent>

          <TabsContent value="expenses" className="space-y-4">
            <ExpensesView />
          </TabsContent>

          <TabsContent value="balances" className="space-y-4">
            <BalancesView />
          </TabsContent>
        </Tabs>
      </main>

      {/* Dialogs */}
      <CreateGroupDialog open={createGroupOpen} onOpenChange={setCreateGroupOpen} />
      <AddExpenseDialog open={addExpenseOpen} onOpenChange={setAddExpenseOpen} />
      <MintSense open={showMintSense} onOpenChange={setShowMintSense} />
    </div>
  );
};