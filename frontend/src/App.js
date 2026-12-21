import React, { useCallback, useContext, useEffect, useState } from 'react';
import { AuthContext, AuthProvider } from './contexts/AuthContext';
import Layout from './components/layout/Layout';
import { SECTIONS } from './components/layout/sections';
import LoginPage from './pages/LoginPage';
import DocumentUpload from './components/upload/DocumentUpload';
import Dashboard from './components/dashboard/Dashboard';
import LoadingSpinner from './components/ui/LoadingSpinner';
import useDashboardData from './hooks/useDashboardData';
import './styles/App.css';

const fromHash = () => {
  const id = window.location.hash.replace('#', '');
  return SECTIONS.some((s) => s.id === id) ? id : 'overview';
};

function SignedInApp({ user, token, logout }) {
  const [section, setSection] = useState(fromHash);
  const data = useDashboardData(token);

  useEffect(() => {
    const onHash = () => setSection(fromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const select = useCallback((id) => {
    if (window.location.hash !== `#${id}`) window.location.hash = id;
    setSection(id);
    window.scrollTo(0, 0);
  }, []);

  return (
    <Layout current={section} onSelect={select} user={user} onSignOut={logout}>
      {section === 'scan' ? (
        <DocumentUpload canSave={Boolean(user?.canSave)} onSaved={data.reload} onNavigate={select} />
      ) : (
        <Dashboard section={section} data={data} onNavigate={select} onSignOut={logout} />
      )}
    </Layout>
  );
}

function MainApp() {
  const { user, loading, token, logout } = useContext(AuthContext);

  if (loading) return <LoadingSpinner fullScreen message="Signing you in" />;
  if (!user && !token) return <LoginPage />;
  return <SignedInApp user={user} token={token} logout={logout} />;
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
