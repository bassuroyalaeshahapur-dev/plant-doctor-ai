import React, { useState, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import LoginPage from './components/LoginPage';
import DashboardPage from './components/DashboardPage';
import { getStoredLanguage, storeLanguage } from './i18n/translations';
import './index.css';

function EntryRouter() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'scanner'
  const [language, setLanguage] = useState(() => getStoredLanguage());

  const handleLanguageChange = useCallback((nextLang) => {
    setLanguage(nextLang);
    storeLanguage(nextLang);
  }, []);

  if (!user) {
    return (
      <LoginPage
        onLogin={(userInfo) => {
          setUser(userInfo);
          setView('dashboard');
        }}
      />
    );
  }

  if (view === 'scanner') {
    return (
      <App
        language={language}
        onLanguageChange={handleLanguageChange}
        onBackToDashboard={() => setView('dashboard')}
      />
    );
  }

  return (
    <DashboardPage
      user={user}
      language={language}
      onLanguageChange={handleLanguageChange}
      onOpenScanner={() => setView('scanner')}
      onLogout={() => {
        setUser(null);
        setView('dashboard');
      }}
    />
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <EntryRouter />
  </React.StrictMode>
);
