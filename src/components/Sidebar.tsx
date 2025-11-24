import { Home, FileText, Trophy, Gift, TrendingUp, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import engageLogo from '../assets/m-favicon.png';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: 'overview' | 'surveys' | 'competitions' | 'rewards' | 'leaderboard') => void;
}

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const { signOut, profile } = useAuth();

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'surveys', label: 'Surveys', icon: FileText },
    { id: 'competitions', label: 'Competitions', icon: Trophy },
    { id: 'rewards', label: 'Rewards', icon: Gift },
    { id: 'leaderboard', label: 'Leaderboard', icon: TrendingUp },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-full flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center">
            {/* <Trophy className="w-6 h-6 text-white" /> */}
            <img src={engageLogo} alt="Engage Logo" className="w-10 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900">User Eng</h2>
            <p className="text-xs text-gray-500">Employee Platform</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Your Points</span>
            <span className="text-2xl font-bold text-blue-600">{profile?.points || 0}</span>
          </div>
          <div className="w-full bg-white rounded-full h-2">
            <div
              className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full"
              style={{ width: `${Math.min(((profile?.points || 0) % 1000) / 10, 100)}%` }}
            />
          </div>
          <p className="text-xs text-gray-600 mt-2">Level {profile?.level || 1}</p>
        </div>

        <button
          onClick={() => signOut()}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </div>
  );
}
