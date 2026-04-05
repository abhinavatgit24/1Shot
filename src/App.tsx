import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Auth from './components/Auth';
import Header from './components/Header';
import Feed from './components/Feed';
import Leaderboard from './components/Leaderboard';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState<'feed' | 'leaderboard'>('feed');

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030303] flex items-center justify-center">
        <div className="text-zinc-500 text-sm font-medium">Loading…</div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-[#030303]">
      <Header currentView={currentView} onViewChange={setCurrentView} />

      <main className="max-w-4xl mx-auto px-4 py-6">
        {currentView === 'feed' ? <Feed /> : <Leaderboard />}
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
