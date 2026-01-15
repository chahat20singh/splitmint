import { Group, Expense, Participant } from '@/app/context/AppContext';

export const createDemoData = (userId: string) => {
  const participants: Participant[] = [
    { id: 'demo_p1', name: 'Alice', color: '#3b82f6' },
    { id: 'demo_p2', name: 'Bob', color: '#f59e0b' },
    { id: 'demo_p3', name: 'Charlie', color: '#8b5cf6' },
  ];

  const demoGroups: Group[] = [
    {
      id: 'demo_group_1',
      name: 'Weekend Trip',
      ownerId: userId,
      participants: [participants[0], participants[1]],
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'demo_group_2',
      name: 'Apartment Rent',
      ownerId: userId,
      participants: [participants[1], participants[2]],
      createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];

  const demoExpenses: Expense[] = [
    {
      id: 'demo_exp_1',
      groupId: 'demo_group_1',
      amount: 150.00,
      description: 'Hotel booking for weekend',
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      payerId: userId,
      splitMode: 'equal',
      splits: [
        { participantId: userId },
        { participantId: 'demo_p1' },
        { participantId: 'demo_p2' },
      ],
      category: 'Accommodation',
    },
    {
      id: 'demo_exp_2',
      groupId: 'demo_group_1',
      amount: 85.50,
      description: 'Dinner at Italian restaurant',
      date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      payerId: 'demo_p1',
      splitMode: 'equal',
      splits: [
        { participantId: userId },
        { participantId: 'demo_p1' },
        { participantId: 'demo_p2' },
      ],
      category: 'Food & Dining',
    },
    {
      id: 'demo_exp_3',
      groupId: 'demo_group_1',
      amount: 45.00,
      description: 'Gas for the trip',
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      payerId: 'demo_p2',
      splitMode: 'percentage',
      splits: [
        { participantId: userId, percentage: 40 },
        { participantId: 'demo_p1', percentage: 30 },
        { participantId: 'demo_p2', percentage: 30 },
      ],
      category: 'Transportation',
    },
    {
      id: 'demo_exp_4',
      groupId: 'demo_group_2',
      amount: 1200.00,
      description: 'Monthly rent payment',
      date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      payerId: userId,
      splitMode: 'equal',
      splits: [
        { participantId: userId },
        { participantId: 'demo_p2' },
        { participantId: 'demo_p3' },
      ],
      category: 'Utilities',
    },
    {
      id: 'demo_exp_5',
      groupId: 'demo_group_2',
      amount: 75.00,
      description: 'Internet bill',
      date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      payerId: 'demo_p3',
      splitMode: 'equal',
      splits: [
        { participantId: userId },
        { participantId: 'demo_p2' },
        { participantId: 'demo_p3' },
      ],
      category: 'Utilities',
    },
  ];

  return { demoGroups, demoExpenses };
};
