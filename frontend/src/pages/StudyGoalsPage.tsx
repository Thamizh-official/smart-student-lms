import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { CheckSquare, Plus, Award, Flame, Trash2, ArrowUpCircle } from 'lucide-react';

interface Goal {
  id: number;
  title: string;
  description: string;
  type: string; // DAILY, WEEKLY, MONTHLY
  targetValue: number;
  currentValue: number;
  isCompleted: boolean;
}

interface ProfileData {
  xp: number;
  level: number;
  studyStreak: number;
  badges: string; // JSON string
}

const StudyGoalsPage: React.FC = () => {
  const { user } = useAuth();
  
  const [goals, setGoals] = useState<Goal[]>([]);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('DAILY');
  const [targetValue, setTargetValue] = useState(120); // Minutes or counts

  const fetchGoalData = () => {
    if (user?.userId) {
      api.get(`/goals/user/${user.userId}`).then(res => {
        setGoals(res.data);
        setLoading(false);
      }).catch(() => setLoading(false));

      api.get(`/dashboard/${user.userId}`).then(res => {
        setProfile(res.data.profile);
      }).catch(() => {});
    }
  };

  useEffect(() => {
    fetchGoalData();
  }, [user]);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.userId || !title.trim()) return;

    try {
      await api.post('/goals', {
        userId: user.userId,
        title,
        description,
        type,
        targetValue,
        currentValue: 0,
        isCompleted: false
      });
      fetchGoalData();
      setShowAddForm(false);
      setTitle('');
      setDescription('');
    } catch (err) {
      alert("Failed to save goal.");
    }
  };

  const handleIncrementProgress = async (id: number) => {
    try {
      await api.put(`/goals/${id}/progress`, { value: 15 }); // Increments by 15 mins/points
      fetchGoalData();
    } catch (err) {
      alert("Failed to update goal progress.");
    }
  };

  const handleDeleteGoal = async (id: number) => {
    try {
      await api.delete(`/goals/${id}`);
      fetchGoalData();
    } catch (err) {
      alert("Failed to delete goal.");
    }
  };

  const badgesList: string[] = profile?.badges ? JSON.parse(profile.badges) : ["First Streak", "Goal Crusher"];

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
            <CheckSquare className="text-indigo-500" />
            <span>Study Goal Tracker</span>
          </h1>
          <p className="text-slate-400 text-xs mt-1">Set focus limits, track completion milestones, and earn level-up badges.</p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-bold border-b-[4px] border-emerald-800 active:translate-y-[2px] transition-all"
        >
          <Plus size={14} />
          <span>New Goal</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left side checklist */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Creator Form */}
          {showAddForm && (
            <div className="p-5 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark">
              <h3 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2 mb-4">
                Record Focus Goal
              </h3>

              <form onSubmit={handleCreateGoal} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Goal Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Solve dynamic coding targets"
                    className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Type</label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-white"
                    >
                      <option value="DAILY">Daily</option>
                      <option value="WEEKLY">Weekly</option>
                      <option value="MONTHLY">Monthly</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Limit Target</label>
                    <input
                      type="number"
                      required
                      value={targetValue}
                      onChange={(e) => setTargetValue(Number(e.target.value))}
                      className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-white"
                    />
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Description</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Review algorithmic problems..."
                    className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-white"
                  />
                </div>

                <div className="col-span-1 sm:col-span-2 flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold"
                  >
                    Save Goal
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Goal checklist */}
          <div className="p-5 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark space-y-4">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">Active Commitments</h3>

            {loading ? (
              <p className="text-xs text-slate-400">Loading goals...</p>
            ) : goals.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No goals recorded yet. Record some focus goals to build study streaks.</p>
            ) : (
              <div className="space-y-3">
                {goals.map((goal) => {
                  const pct = Math.min(((goal.currentValue / goal.targetValue) * 100), 100);
                  
                  return (
                    <div 
                      key={goal.id} 
                      className={`p-4 rounded-2xl border transition-all ${
                        goal.isCompleted 
                          ? 'bg-emerald-500/5 border-emerald-500/20' 
                          : 'bg-slate-100/50 dark:bg-slate-800/30 border-transparent'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className={`text-xs font-bold ${goal.isCompleted ? 'text-emerald-500 line-through' : 'text-slate-800 dark:text-slate-200'}`}>
                            {goal.title}
                          </h4>
                          <p className="text-[10px] text-slate-400 font-medium">{goal.description}</p>
                        </div>
                        <span className="text-[9px] font-extrabold text-indigo-500 bg-indigo-500/10 px-2 py-0.5 rounded-full uppercase">
                          {goal.type}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-300 ${goal.isCompleted ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                            style={{ width: `${pct}%` }}
                          ></div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-slate-400">
                            {goal.currentValue} / {goal.targetValue}
                          </span>
                          
                          {!goal.isCompleted && (
                            <button
                              onClick={() => handleIncrementProgress(goal.id)}
                              className="px-2 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[9px] font-bold"
                            >
                              +15m
                            </button>
                          )}
                          
                          <button
                            onClick={() => handleDeleteGoal(goal.id)}
                            className="p-1 text-slate-400 hover:text-rose-500 rounded"
                            aria-label="Delete Goal"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right side levels and badges list */}
        <div className="space-y-6">
          
          {/* Level Progress */}
          <div className="p-6 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark flex flex-col justify-between">
            <div className="text-center pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="w-12 h-12 bg-indigo-500/10 text-indigo-500 rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-2">
                {profile?.level || 1}
              </div>
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Level {profile?.level || 1} Student</h4>
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">{profile?.xp || 0} Total XP</span>
            </div>

            <div className="pt-4 space-y-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">XP Achievements</span>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <ArrowUpCircle size={14} className="text-indigo-500" />
                <span>Next level unlocked at {(Math.floor((profile?.xp || 0) / 1000) + 1) * 1000} XP</span>
              </div>
            </div>
          </div>

          {/* Gamified Badges */}
          <div className="p-6 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark space-y-3">
            <h3 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Achievements</h3>
            
            <div className="space-y-2">
              {badgesList.map((badge, idx) => (
                <div key={idx} className="flex items-center gap-2.5 p-2 bg-amber-500/5 border border-amber-500/10 rounded-xl text-xs text-amber-500 font-bold">
                  <Award size={14} />
                  <span>{badge}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudyGoalsPage;
