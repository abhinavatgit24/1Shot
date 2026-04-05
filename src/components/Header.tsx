import { House, Trophy, SignOut } from '@phosphor-icons/react';
import { useAuth } from '../contexts/AuthContext';
import OneShotWordmark from './OneShotWordmark';

interface HeaderProps {
  currentView: 'feed' | 'leaderboard';
  onViewChange: (view: 'feed' | 'leaderboard') => void;
}

export default function Header({ currentView, onViewChange }: HeaderProps) {
  const { profile, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-[#0a0a0b]/95 backdrop-blur-md">
      <div className="max-w-4xl mx-auto px-4 py-3.5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-5 min-w-0">
            <div className="select-none shrink-0 pt-0.5">
              <OneShotWordmark variant="header" />
            </div>

            <nav className="flex gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => onViewChange('feed')}
                className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  currentView === 'feed'
                    ? 'bg-red-600 text-white shadow-lg shadow-red-900/25'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/80'
                }`}
              >
                <House size={18} weight={currentView === 'feed' ? 'fill' : 'regular'} className="shrink-0 opacity-90" />
                <span>Feed</span>
              </button>

              <button
                type="button"
                onClick={() => onViewChange('leaderboard')}
                className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  currentView === 'leaderboard'
                    ? 'bg-red-600 text-white shadow-lg shadow-red-900/25'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/80'
                }`}
              >
                <Trophy size={18} weight={currentView === 'leaderboard' ? 'fill' : 'regular'} className="shrink-0 opacity-90" />
                <span className="hidden sm:inline">Top posts</span>
                <span className="sm:hidden">Top</span>
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="text-sm text-zinc-500 max-w-[120px] sm:max-w-none truncate hidden sm:inline">
              u/{profile?.username}
            </span>
            <button
              type="button"
              onClick={signOut}
              className="flex items-center gap-2 px-3 py-2 text-zinc-400 hover:text-white hover:bg-zinc-800/80 rounded-full transition-colors"
              title="Sign out"
            >
              <SignOut size={18} weight="regular" />
              <span className="text-sm font-medium hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
