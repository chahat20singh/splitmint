import React, { useState } from 'react';
import { AuthProvider, useAuth } from '@/app/context/AuthContext';
import { AppProvider } from '@/app/context/AppContext';
import { Login } from '@/app/components/auth/Login';
import { Register } from '@/app/components/auth/Register';
import { Dashboard } from '@/app/components/dashboard/Dashboard';
import { Toaster } from '@/app/components/ui/sonner';

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [showRegister, setShowRegister] = useState(false);

  if (!isAuthenticated) {
    return showRegister ? (
      <Register onSwitchToLogin={() => setShowRegister(false)} />
    ) : (
      <Login onSwitchToRegister={() => setShowRegister(true)} />
    );
  }

  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
      <Toaster position="top-right" />
    </AuthProvider>
  );
}
