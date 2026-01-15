import React from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useApp } from '@/app/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { ArrowRight, TrendingUp, TrendingDown, Users, CheckCircle } from 'lucide-react';

export const BalancesView = () => {
  const { user } = useAuth();
  const { groups, getGroupBalances, getSettlementSuggestions } = useApp();

  const getParticipantName = (participantId: string, groupId: string) => {
    if (participantId === user?.id) return 'You';
    
    const group = groups.find(g => g.id === groupId);
    if (!group) return 'Unknown';
    
    const participant = group.participants.find(p => p.id === participantId);
    return participant?.name || 'Unknown';
  };

  if (groups.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No groups yet</h3>
            <p className="text-gray-600">Create a group to start tracking balances</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => {
        const balances = getGroupBalances(group.id);
        const settlements = getSettlementSuggestions(group.id);
        
        // Filter balances involving the current user
        const userOwes = balances.filter(b => b.from === user?.id);
        const owedToUser = balances.filter(b => b.to === user?.id);
        const userSettlements = settlements.filter(s => s.from === user?.id || s.to === user?.id);

        return (
          <Card key={group.id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {group.name}
                <Badge variant="secondary" className="ml-2">
                  {group.participants.length + 1} members
                </Badge>
              </CardTitle>
              <CardDescription>
                Balance overview and settlement suggestions
              </CardDescription>
            </CardHeader>

            <CardContent>
              <Tabs defaultValue="overview" className="space-y-4">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="detailed">Detailed</TabsTrigger>
                  <TabsTrigger value="settlement">Settlement</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* You Owe */}
                    <div className="p-4 rounded-lg border bg-red-50/50">
                      <div className="flex items-center gap-2 mb-3">
                        <TrendingUp className="w-5 h-5 text-red-600" />
                        <h4 className="font-medium text-red-900">You Owe</h4>
                      </div>
                      {userOwes.length === 0 ? (
                        <p className="text-sm text-gray-600">Nothing to pay</p>
                      ) : (
                        <div className="space-y-2">
                          {userOwes.map((balance, idx) => (
                            <div key={idx} className="flex items-center justify-between text-sm">
                              <span className="text-gray-700">
                                {getParticipantName(balance.to, group.id)}
                              </span>
                              <span className="font-semibold text-red-700">
                                ${balance.amount.toFixed(2)}
                              </span>
                            </div>
                          ))}
                          <div className="pt-2 border-t border-red-200">
                            <div className="flex items-center justify-between font-semibold">
                              <span className="text-red-900">Total</span>
                              <span className="text-red-700">
                                ${userOwes.reduce((sum, b) => sum + b.amount, 0).toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Owed to You */}
                    <div className="p-4 rounded-lg border bg-green-50/50">
                      <div className="flex items-center gap-2 mb-3">
                        <TrendingDown className="w-5 h-5 text-green-600" />
                        <h4 className="font-medium text-green-900">Owed to You</h4>
                      </div>
                      {owedToUser.length === 0 ? (
                        <p className="text-sm text-gray-600">Nothing owed</p>
                      ) : (
                        <div className="space-y-2">
                          {owedToUser.map((balance, idx) => (
                            <div key={idx} className="flex items-center justify-between text-sm">
                              <span className="text-gray-700">
                                {getParticipantName(balance.from, group.id)}
                              </span>
                              <span className="font-semibold text-green-700">
                                ${balance.amount.toFixed(2)}
                              </span>
                            </div>
                          ))}
                          <div className="pt-2 border-t border-green-200">
                            <div className="flex items-center justify-between font-semibold">
                              <span className="text-green-900">Total</span>
                              <span className="text-green-700">
                                ${owedToUser.reduce((sum, b) => sum + b.amount, 0).toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="detailed" className="space-y-3">
                  {balances.length === 0 ? (
                    <div className="text-center py-8">
                      <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                      <p className="text-gray-600">All settled up! No outstanding balances.</p>
                    </div>
                  ) : (
                    balances.map((balance, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 p-3 rounded-lg border bg-white"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className={`font-medium ${balance.from === user?.id ? 'text-red-700' : 'text-gray-900'}`}>
                              {getParticipantName(balance.from, group.id)}
                            </span>
                            <ArrowRight className="w-4 h-4 text-gray-400" />
                            <span className={`font-medium ${balance.to === user?.id ? 'text-green-700' : 'text-gray-900'}`}>
                              {getParticipantName(balance.to, group.id)}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">
                            ${balance.amount.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </TabsContent>

                <TabsContent value="settlement" className="space-y-3">
                  {settlements.length === 0 ? (
                    <div className="text-center py-8">
                      <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                      <p className="text-gray-600">All settled up! No payments needed.</p>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm text-gray-600 mb-4">
                        Simplified settlement path to minimize transactions:
                      </p>
                      {settlements.map((settlement, idx) => {
                        const isUserInvolved = settlement.from === user?.id || settlement.to === user?.id;
                        
                        return (
                          <div
                            key={idx}
                            className={`p-4 rounded-lg border ${
                              isUserInvolved ? 'bg-emerald-50 border-emerald-200' : 'bg-white'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className={`font-medium ${settlement.from === user?.id ? 'text-red-700' : 'text-gray-900'}`}>
                                    {getParticipantName(settlement.from, group.id)}
                                  </span>
                                  <ArrowRight className="w-4 h-4 text-gray-400" />
                                  <span className={`font-medium ${settlement.to === user?.id ? 'text-green-700' : 'text-gray-900'}`}>
                                    {getParticipantName(settlement.to, group.id)}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-600">
                                  Payment #{idx + 1}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-xl font-bold text-gray-900">
                                  ${settlement.amount.toFixed(2)}
                                </p>
                              </div>
                            </div>
                            {isUserInvolved && (
                              <div className="mt-3 pt-3 border-t border-emerald-200">
                                {settlement.from === user?.id ? (
                                  <p className="text-sm text-red-700">
                                    ⚠️ You need to pay {getParticipantName(settlement.to, group.id)}
                                  </p>
                                ) : (
                                  <p className="text-sm text-green-700">
                                    ✓ You will receive from {getParticipantName(settlement.from, group.id)}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
