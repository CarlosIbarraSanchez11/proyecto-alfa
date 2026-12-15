import React, { useCallback, useEffect, useState } from 'react';
import { clearAuthSession, getStoredToken, getStoredUser } from './api/client';
import { Layout, type NavTab } from './components/Layout';
import { ToastContainer, type ToastMessage } from './components/Toast';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { AccountsPage } from './pages/AccountsPage';
import { SubscriptionsPage } from './pages/SubscriptionsPage';
import { ClientsPage } from './pages/ClientsPage';
import { ProvidersPage } from './pages/ProvidersPage';

export default function App() {
  const [user, setUser] = useState<{ username: string; fullName: string; role: string } | null>(() => {
    return getStoredToken() ? getStoredUser() : null;
  });
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((type: 'success' | 'error', text: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
      notify('error', 'Tu sesión JWT expiró. Inicia sesión nuevamente.');
    };
    window.addEventListener('streamops:unauthorized', onUnauthorized);
    return () => window.removeEventListener('streamops:unauthorized', onUnauthorized);
  }, [notify]);

  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
  };

  if (!user) {
    return (
      <>
        <LoginPage onSuccess={(u) => setUser(u)} />
        <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
      </>
    );
  }

  return (
    <>
      <Layout activeTab={activeTab} onSelectTab={setActiveTab} user={user} onLogout={handleLogout}>
        {activeTab === 'dashboard' && <DashboardPage onNavigate={setActiveTab} onNotify={notify} />}
        {activeTab === 'accounts' && <AccountsPage onNotify={notify} />}
        {activeTab === 'subscriptions' && <SubscriptionsPage onNotify={notify} />}
        {activeTab === 'clients' && <ClientsPage onNotify={notify} />}
        {activeTab === 'providers' && <ProvidersPage onNotify={notify} />}
      </Layout>
      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
    </>
  );
}
