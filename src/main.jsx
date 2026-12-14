import React, { useState, useCallback, useMemo } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import LoginPage from './components/LoginPage';
import DashboardPage from './components/DashboardPage';
import { getStoredLanguage, storeLanguage } from './i18n/translations';
import {
  normalizeUserKey,
  setActiveUserKey,
  clearActiveUserSession,
} from './utils/userSession';
import './index.css';

function EntryRouter() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'scanner'
  const [language, setLanguage] = useState(() => getStoredLanguage());

  const userKey = useMemo(() => (user ? normalizeUserKey(user) : null), [user]);

  const handleLanguageChange = useCallback((nextLang) => {
    setLanguage(nextLang);
    storeLanguage(nextLang);
  }, []);

  const handleLogin = useCallback((userInfo) => {
    const nextKey = normalizeUserKey(userInfo);
    setActiveUserKey(nextKey);
    setUser(userInfo);
    setView('dashboard');
  }, []);

  const handleLogout = useCallback(() => {
    clearActiveUserSession();
    setUser(null);
    setView('dashboard');
  }, []);

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (view === 'scanner') {
    return (
      <App
        key={`scanner-${userKey}`}
        userKey={userKey}
        language={language}
        onLanguageChange={handleLanguageChange}
        onBackToDashboard={() => setView('dashboard')}
      />
    );
  }

  return (
    <DashboardPage
      key={`dashboard-${userKey}`}
      user={user}
      userKey={userKey}
      language={language}
      onLanguageChange={handleLanguageChange}
      onOpenScanner={() => setView('scanner')}
      onLogout={handleLogout}
    />
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <EntryRouter />
  </React.StrictMode>
);
