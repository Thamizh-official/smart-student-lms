import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Sun, Moon, Bell, Flame, Award, HelpCircle } from 'lucide-react';

interface NotificationItem {
  id: number;
  text: string;
  type: 'alert' | 'info' | 'success';
}

const Header: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  
  const [streak, setStreak] = useState(5);
  const [xp, setXp] = useState(450);
  const [level, setLevel] = useState(2);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    { id: 1, text: "Warning: Physics attendance dropped to 68%", type: 'alert' },
    { id: 2, text: "Mathematics assignment due tomorrow!", type: 'info' },
    { id: 3, text: "Streak maintained! Logged focus hours today.", type: 'success' }
  ]);

  // Fetch updated dashboard variables
  useEffect(() => {
    if (user?.userId) {
      api.get(`/dashboard/${user.userId}`)
        .then((res) => {
          const profile = res.data.profile;
          if (profile) {
            setStreak(profile.studyStreak || 0);
            setXp(profile.xp || 0);
            setLevel(profile.level || 1);
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const clearNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <header className="fixed top-0 right-0 left-64 h-16 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800/80 px-6 flex items-center justify-between z-30 transition-colors duration-200">
      
      {/* Search mock or header text */}
      <div className="flex items-center gap-2">
        <h2 className="font-extrabold text-slate-800 dark:text-white text-md tracking-tight">
          Welcome back, <span className="text-indigo-500">{user?.username || 'Student'}</span>!
        </h2>
      </div>

      {/* Action Widgets */}
      <div className="flex items-center gap-5">
        
        {/* Gamified details */}
        <div className="flex items-center gap-3">
          {/* Level display */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-indigo-500/10 text-indigo-500 rounded-full text-xs font-bold">
            <Award size={14} />
            <span>Lvl {level}</span>
          </div>

          {/* XP Bar */}
          <div className="hidden sm:flex flex-col">
            <div className="flex justify-between text-[10px] font-bold text-slate-400">
              <span>{xp % 1000} / 1000 XP</span>
            </div>
            <div className="w-24 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                style={{ width: `${(xp % 1000) / 10}%` }}
              ></div>
            </div>
          </div>

          {/* Streak indicator */}
          <div className="flex items-center gap-1 px-2.5 py-1 bg-amber-500/10 text-amber-500 rounded-full text-xs font-bold animate-pulse">
            <Flame size={14} fill="currentColor" />
            <span>{streak} Days</span>
          </div>
        </div>

        {/* Theme mode toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 text-slate-400 hover:text-slate-100 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-150"
          aria-label="Toggle Theme"
        >
          {theme === 'light' ? <Moon size={20} className="text-slate-500" /> : <Sun size={20} className="text-yellow-400" />}
        </button>

        {/* Notifications bells */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 text-slate-400 hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-150 relative"
            aria-label="Notifications"
          >
            <Bell size={20} className="text-slate-500 dark:text-slate-400" />
            {notifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full"></span>
            )}
          </button>

          {/* Dropdown panel */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xl z-50 p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Alerts & Notifications</h3>
                <span className="text-[10px] text-slate-400 font-bold">{notifications.length} Unread</span>
              </div>
              
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">No notifications yet!</p>
                ) : (
                  notifications.map((item) => (
                    <div 
                      key={item.id}
                      className={`flex justify-between items-start gap-2 p-2.5 rounded-xl text-xs transition-colors ${
                        item.type === 'alert' 
                          ? 'bg-rose-500/10 text-rose-500 border border-rose-500/10' 
                          : item.type === 'success'
                          ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/10'
                          : 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/10'
                      }`}
                    >
                      <p className="leading-normal">{item.text}</p>
                      <button 
                        onClick={() => clearNotification(item.id)}
                        className="text-[10px] hover:underline font-bold"
                      >
                        Dismiss
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
