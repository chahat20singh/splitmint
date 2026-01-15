import React, { useState } from 'react';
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
import { Textarea } from '@/app/components/ui/textarea';
import { Card, CardContent } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Sparkles, Wand2, ArrowRight, CheckCircle, Send } from 'lucide-react';
import { toast } from 'sonner';

interface MintSenseProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ParsedExpense {
  description: string;
  amount: number;
  category?: string;
  confidence: number;
}

export const MintSense = ({ open, onOpenChange }: MintSenseProps) => {
  const { user } = useAuth();
  const { groups, addExpense } = useApp();
  const [input, setInput] = useState('');
  const [processing, setProcessing] = useState(false);
  const [parsedExpense, setParsedExpense] = useState<ParsedExpense | null>(null);
  const [selectedGroup, setSelectedGroup] = useState('');

  const parseNaturalLanguage = (text: string): ParsedExpense | null => {
    // Simple natural language parser (in real app, this would use AI/LLM)
    const amountRegex = /\$?(\d+(?:\.\d{2})?)/;
    const amountMatch = text.match(amountRegex);
    
    if (!amountMatch) return null;

    const amount = parseFloat(amountMatch[1]);
    
    // Extract description (everything except amount)
    let description = text.replace(amountRegex, '').trim();
    description = description.replace(/^(paid|spent|owe|owes|for|on)\s+/i, '').trim();
    
    if (!description) {
      description = 'Expense';
    }

    // Simple category detection
    const categories: { [key: string]: string[] } = {
      'Food & Dining': ['lunch', 'dinner', 'breakfast', 'restaurant', 'food', 'eat', 'cafe', 'coffee'],
      'Transportation': ['uber', 'lyft', 'taxi', 'gas', 'fuel', 'parking', 'bus', 'train'],
      'Entertainment': ['movie', 'concert', 'show', 'game', 'tickets', 'netflix'],
      'Shopping': ['shopping', 'store', 'buy', 'bought', 'purchase'],
      'Utilities': ['electricity', 'water', 'internet', 'phone', 'bill'],
      'Groceries': ['grocery', 'groceries', 'market', 'supermarket'],
    };

    let category = 'Other';
    const lowerText = text.toLowerCase();
    
    for (const [cat, keywords] of Object.entries(categories)) {
      if (keywords.some(keyword => lowerText.includes(keyword))) {
        category = cat;
        break;
      }
    }

    return {
      description: description.charAt(0).toUpperCase() + description.slice(1),
      amount,
      category,
      confidence: 0.85 + Math.random() * 0.14, // Simulated confidence
    };
  };

  const handleAnalyze = () => {
    if (!input.trim()) {
      toast.error('Please enter a description');
      return;
    }

    setProcessing(true);

    // Simulate AI processing
    setTimeout(() => {
      const parsed = parseNaturalLanguage(input);
      
      if (parsed) {
        setParsedExpense(parsed);
      } else {
        toast.error('Could not parse expense. Try including an amount (e.g., $50 for lunch)');
      }
      
      setProcessing(false);
    }, 800);
  };

  const handleAddExpense = () => {
    if (!parsedExpense || !selectedGroup) {
      toast.error('Please select a group');
      return;
    }

    const group = groups.find(g => g.id === selectedGroup);
    if (!group) return;

    // Add as equal split by default
    const allParticipantIds = [user!.id, ...group.participants.map(p => p.id)];
    
    addExpense({
      groupId: selectedGroup,
      amount: parsedExpense.amount,
      description: parsedExpense.description,
      date: new Date().toISOString().split('T')[0],
      payerId: user!.id,
      splitMode: 'equal',
      splits: allParticipantIds.map(id => ({ participantId: id })),
      category: parsedExpense.category,
    });

    toast.success('Expense added via MintSense!');
    setInput('');
    setParsedExpense(null);
    setSelectedGroup('');
    onOpenChange(false);
  };

  const examplePrompts = [
    'Paid $45.50 for dinner at the restaurant',
    'Spent $120 on groceries',
    '$35 uber ride home',
    'Coffee at cafe for $8.50',
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-600" />
            MintSense AI
          </DialogTitle>
          <DialogDescription>
            Convert natural language to structured expenses with AI
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Input Section */}
          <div className="space-y-3">
            <label className="text-sm font-medium">
              Describe your expense naturally
            </label>
            <Textarea
              placeholder="e.g., 'Paid $50 for dinner with friends' or 'Spent $120 on groceries'"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={3}
              className="resize-none"
            />
            <Button
              onClick={handleAnalyze}
              disabled={processing || !input.trim()}
              className="w-full gap-2"
            >
              {processing ? (
                <>
                  <Wand2 className="w-4 h-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Analyze with AI
                </>
              )}
            </Button>
          </div>

          {/* Example Prompts */}
          {!parsedExpense && (
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Try these examples:</p>
              <div className="flex flex-wrap gap-2">
                {examplePrompts.map((prompt, idx) => (
                  <Badge
                    key={idx}
                    variant="outline"
                    className="cursor-pointer hover:bg-emerald-50 hover:border-emerald-300"
                    onClick={() => setInput(prompt)}
                  >
                    {prompt}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Parsed Result */}
          {parsedExpense && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-600">
                <CheckCircle className="w-5 h-5" />
                <span className="font-medium">Expense parsed successfully!</span>
              </div>

              <Card className="border-emerald-200 bg-emerald-50/50">
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm text-gray-600">Description</p>
                        <p className="font-medium text-gray-900">{parsedExpense.description}</p>
                      </div>
                      <Badge variant="secondary">{parsedExpense.category}</Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-3 border-t border-emerald-200">
                      <div>
                        <p className="text-sm text-gray-600">Amount</p>
                        <p className="text-2xl font-bold text-gray-900">
                          ${parsedExpense.amount.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Confidence</p>
                        <p className="text-lg font-semibold text-emerald-600">
                          {(parsedExpense.confidence * 100).toFixed(0)}%
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Group Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Add to Group</label>
                <div className="grid grid-cols-1 gap-2">
                  {groups.length === 0 ? (
                    <p className="text-sm text-gray-600 py-4 text-center">
                      Create a group first to add expenses
                    </p>
                  ) : (
                    groups.map((group) => (
                      <button
                        key={group.id}
                        onClick={() => setSelectedGroup(group.id)}
                        className={`p-3 rounded-lg border text-left transition-all ${
                          selectedGroup === group.id
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">{group.name}</p>
                            <p className="text-sm text-gray-600">
                              {group.participants.length + 1} members • Equal split
                            </p>
                          </div>
                          {selectedGroup === group.id && (
                            <CheckCircle className="w-5 h-5 text-emerald-600" />
                          )}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setParsedExpense(null);
                    setSelectedGroup('');
                  }}
                  className="flex-1"
                >
                  Try Again
                </Button>
                <Button
                  onClick={handleAddExpense}
                  disabled={!selectedGroup}
                  className="flex-1 gap-2"
                >
                  Add Expense
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Features */}
          <div className="pt-4 border-t">
            <p className="text-sm font-medium text-gray-900 mb-3">MintSense Features</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Smart Parsing</p>
                  <p className="text-xs text-gray-600">Extract amounts and descriptions</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Auto-Categorize</p>
                  <p className="text-xs text-gray-600">Intelligent expense categories</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
