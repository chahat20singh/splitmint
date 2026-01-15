import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';

export interface Participant {
  id: string;
  name: string;
  color?: string;
  avatar?: string;
}

export interface Group {
  id: string;
  name: string;
  ownerId: string;
  participants: Participant[];
  createdAt: string;
}

export interface Expense {
  id: string;
  groupId: string;
  amount: number;
  description: string;
  date: string;
  payerId: string;
  splitMode: 'equal' | 'custom' | 'percentage';
  splits: { participantId: string; amount?: number; percentage?: number }[];
  category?: string;
}

export interface Balance {
  from: string;
  to: string;
  amount: number;
}

interface AppContextType {
  groups: Group[];
  expenses: Expense[];
  addGroup: (group: Omit<Group, 'id' | 'createdAt'>) => void;
  updateGroup: (id: string, updates: Partial<Group>) => void;
  deleteGroup: (id: string) => void;
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  updateExpense: (id: string, updates: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  getGroupBalances: (groupId: string) => Balance[];
  getSettlementSuggestions: (groupId: string) => Balance[];
  getTotalSpent: () => number;
  getTotalOwed: () => number;
  getTotalOwedToUser: () => number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    if (user) {
      const storedGroups = localStorage.getItem(`splitmint_groups_${user.id}`);
      const storedExpenses = localStorage.getItem(`splitmint_expenses_${user.id}`);
      
      if (storedGroups) setGroups(JSON.parse(storedGroups));
      if (storedExpenses) setExpenses(JSON.parse(storedExpenses));
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(`splitmint_groups_${user.id}`, JSON.stringify(groups));
    }
  }, [groups, user]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(`splitmint_expenses_${user.id}`, JSON.stringify(expenses));
    }
  }, [expenses, user]);

  const addGroup = (group: Omit<Group, 'id' | 'createdAt'>) => {
    const newGroup: Group = {
      ...group,
      id: `group_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setGroups([...groups, newGroup]);
  };

  const updateGroup = (id: string, updates: Partial<Group>) => {
    setGroups(groups.map(g => g.id === id ? { ...g, ...updates } : g));
  };

  const deleteGroup = (id: string) => {
    setGroups(groups.filter(g => g.id !== id));
    setExpenses(expenses.filter(e => e.groupId !== id));
  };

  const addExpense = (expense: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...expense,
      id: `expense_${Date.now()}`,
    };
    setExpenses([...expenses, newExpense]);
  };

  const updateExpense = (id: string, updates: Partial<Expense>) => {
    setExpenses(expenses.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const deleteExpense = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id));
  };

  const getGroupBalances = (groupId: string): Balance[] => {
    const groupExpenses = expenses.filter(e => e.groupId === groupId);
    const group = groups.find(g => g.id === groupId);
    
    if (!group) return [];

    const balances: { [key: string]: number } = {};
    
    // Initialize balances
    group.participants.forEach(p => {
      balances[p.id] = 0;
    });
    if (user) {
      balances[user.id] = 0;
    }

    // Calculate balances
    groupExpenses.forEach(expense => {
      // Payer gets credited
      balances[expense.payerId] = (balances[expense.payerId] || 0) + expense.amount;

      // Split the expense
      if (expense.splitMode === 'equal') {
        const splitAmount = expense.amount / expense.splits.length;
        expense.splits.forEach(split => {
          balances[split.participantId] = (balances[split.participantId] || 0) - splitAmount;
        });
      } else if (expense.splitMode === 'custom') {
        expense.splits.forEach(split => {
          balances[split.participantId] = (balances[split.participantId] || 0) - (split.amount || 0);
        });
      } else if (expense.splitMode === 'percentage') {
        expense.splits.forEach(split => {
          const amount = (expense.amount * (split.percentage || 0)) / 100;
          balances[split.participantId] = (balances[split.participantId] || 0) - amount;
        });
      }
    });

    // Convert to balance array
    const result: Balance[] = [];
    Object.entries(balances).forEach(([from, balance]) => {
      if (balance < 0) {
        Object.entries(balances).forEach(([to, toBalance]) => {
          if (toBalance > 0 && from !== to) {
            const amount = Math.min(Math.abs(balance), toBalance);
            if (amount > 0.01) {
              result.push({ from, to, amount });
            }
          }
        });
      }
    });

    return result;
  };

  const getSettlementSuggestions = (groupId: string): Balance[] => {
    const balances = getGroupBalances(groupId);
    const group = groups.find(g => g.id === groupId);
    
    if (!group) return [];

    // Simple settlement algorithm - can be optimized
    const netBalances: { [key: string]: number } = {};
    
    balances.forEach(b => {
      netBalances[b.from] = (netBalances[b.from] || 0) - b.amount;
      netBalances[b.to] = (netBalances[b.to] || 0) + b.amount;
    });

    const settlements: Balance[] = [];
    const debtors = Object.entries(netBalances).filter(([_, v]) => v < -0.01).map(([k, v]) => ({ id: k, amount: -v }));
    const creditors = Object.entries(netBalances).filter(([_, v]) => v > 0.01).map(([k, v]) => ({ id: k, amount: v }));

    let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
      const amount = Math.min(debtors[i].amount, creditors[j].amount);
      settlements.push({
        from: debtors[i].id,
        to: creditors[j].id,
        amount: Math.round(amount * 100) / 100,
      });

      debtors[i].amount -= amount;
      creditors[j].amount -= amount;

      if (debtors[i].amount < 0.01) i++;
      if (creditors[j].amount < 0.01) j++;
    }

    return settlements;
  };

  const getTotalSpent = (): number => {
    if (!user) return 0;
    return expenses
      .filter(e => e.payerId === user.id)
      .reduce((sum, e) => sum + e.amount, 0);
  };

  const getTotalOwed = (): number => {
    if (!user) return 0;
    let total = 0;
    
    groups.forEach(group => {
      const balances = getGroupBalances(group.id);
      balances.forEach(b => {
        if (b.from === user.id) {
          total += b.amount;
        }
      });
    });
    
    return total;
  };

  const getTotalOwedToUser = (): number => {
    if (!user) return 0;
    let total = 0;
    
    groups.forEach(group => {
      const balances = getGroupBalances(group.id);
      balances.forEach(b => {
        if (b.to === user.id) {
          total += b.amount;
        }
      });
    });
    
    return total;
  };

  return (
    <AppContext.Provider value={{
      groups,
      expenses,
      addGroup,
      updateGroup,
      deleteGroup,
      addExpense,
      updateExpense,
      deleteExpense,
      getGroupBalances,
      getSettlementSuggestions,
      getTotalSpent,
      getTotalOwed,
      getTotalOwedToUser,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
