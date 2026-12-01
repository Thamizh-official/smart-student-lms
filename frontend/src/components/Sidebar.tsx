import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, Calendar, FileText, CheckSquare, 
  Timer, GraduationCap, Award, BrainCircuit, Users, 
  Briefcase, ShieldAlert, LogOut, Flame
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { user, logout } = useAuth();
  
  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Timetable', path: '/timetable', icon: Calendar },
    { name: 'Notes & OCR', path: '/notes', icon: FileText },
    { name: 'Study Goals', path: '/goals', icon: CheckSquare },
    { name: 'Pomodoro', path: '/pomodoro', icon: Timer },
    { name: 'Academic Marks', path: '/marks', icon: GraduationCap },
    { name: 'AI Quizzes', path: '/quiz', icon: Award },
    { name: 'Group Study', path: '/group-study', icon: Users },
    { name: 'Career Hub', path: '/career', icon: Briefcase },
  ];

  const isAdmin = user?.role === 'ADMIN';

  return (
    <aside className="fixed inset-y-0 left-0 w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between p-4 z-40 transition-all duration-300">
      <div>
        {/* Brand logo */}
        <div className="flex items-center gap-3 px-3 py-4 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-pink-500 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-500/20">
            A
          </div>
          <div>
            <h1 className="font-extrabold text-lg text-white leading-none">AEGIS</h1>
            <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">AI Student OS</span>
          </div>
        </div>

        {/* Menu link entries */}
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                  isActive 
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/10' 
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                }`}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </Link>
            );
          })}

          {isAdmin && (
            <Link
              to="/admin"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                location.pathname === '/admin' 
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/10' 
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-rose-400'
              }`}
            >
              <ShieldAlert size={18} />
              <span>Admin Panel</span>
            </Link>
          )}
        </nav>
      </div>

      {/* Logout button info */}
      <div className="border-t border-slate-800 pt-4">
        <div className="flex items-center gap-3 px-3 py-2 mb-4 bg-slate-800/30 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-300 font-bold text-xs uppercase">
            {user?.username ? user.username.substring(0, 2) : 'ST'}
          </div>
          <div className="truncate">
            <h4 className="text-xs font-semibold text-slate-200 truncate">{user?.username}</h4>
            <span className="text-[10px] text-slate-500 font-medium capitalize">{user?.role}</span>
          </div>
        </div>
        
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl font-medium text-sm text-slate-400 hover:bg-rose-950/20 hover:text-rose-400 transition-colors"
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
