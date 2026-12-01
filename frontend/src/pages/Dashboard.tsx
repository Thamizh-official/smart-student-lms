import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  Flame, Award, BookOpen, AlertTriangle, 
  Calendar, CheckCircle, Clock, ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';

interface ProfileData {
  firstName: string;
  lastName: string;
  attendanceRate: number;
  currentGpa: number;
  targetGpa: number;
  studyStreak: number;
  xp: number;
  level: number;
  badges: string; // JSON string
}

interface TimetableEvent {
  id: number;
  title: string;
  startTime: string;
  endTime: string;
  type: string;
  color: string;
}

interface Assignment {
  id: number;
  title: string;
  deadline: string;
  status: string;
}

interface Exam {
  id: number;
  subject: string;
  examDate: string;
  priority: string;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [schedule, setSchedule] = useState<TimetableEvent[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [activities, setActivities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock study time analytics over the week
  const studyHoursData = [
    { day: 'Mon', hours: 2.5 },
    { day: 'Tue', hours: 3.2 },
    { day: 'Wed', hours: 1.8 },
    { day: 'Thu', hours: 4.0 },
    { day: 'Fri', hours: 2.2 },
    { day: 'Sat', hours: 5.5 },
    { day: 'Sun', hours: 3.0 },
  ];

  useEffect(() => {
    if (user?.userId) {
      api.get(`/dashboard/${user.userId}`)
        .then((res) => {
          setProfile(res.data.profile);
          setSchedule(res.data.todaySchedule || []);
          setAssignments(res.data.pendingAssignments || []);
          setExams(res.data.upcomingExams || []);
          setActivities(res.data.recentActivities || []);
          setLoading(false);
        })
        .catch(() => {
          setLoading(false);
        });
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  // Parse badges from JSON
  const badgesList: string[] = profile?.badges ? JSON.parse(profile.badges) : [];

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="p-6 bg-gradient-to-r from-indigo-900 to-slate-900 border border-indigo-500/20 rounded-3xl shadow-premium glow-indigo">
        <h1 className="text-3xl font-extrabold text-white">
          Hi, {profile?.firstName || user?.username}! ✨
        </h1>
        <p className="text-indigo-200 text-sm mt-1">
          You are on a <span className="font-bold text-amber-400">{profile?.studyStreak || 0}-day study streak</span>. You have 3 pending assignments and an exam coming up soon.
        </p>
      </div>

      {/* Numerical Metrics Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        
        {/* Streak */}
        <motion.div whileHover={{ y: -4 }} className="p-5 glass-panel rounded-2xl flex items-center justify-between shadow-premium dark:shadow-premium-dark">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Study Streak</span>
            <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{profile?.studyStreak} Days</h3>
          </div>
          <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl">
            <Flame size={24} fill="currentColor" />
          </div>
        </motion.div>

        {/* GPA */}
        <motion.div whileHover={{ y: -4 }} className="p-5 glass-panel rounded-2xl flex items-center justify-between shadow-premium dark:shadow-premium-dark">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Current CGPA</span>
            <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{profile?.currentGpa?.toFixed(2)}</h3>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl">
            <Award size={24} />
          </div>
        </motion.div>

        {/* Attendance Rate */}
        <motion.div whileHover={{ y: -4 }} className="p-5 glass-panel rounded-2xl flex items-center justify-between shadow-premium dark:shadow-premium-dark">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Attendance Rate</span>
            <h3 className={`text-2xl font-extrabold mt-1 ${profile && profile.attendanceRate < 75 ? 'text-rose-500' : 'text-slate-800 dark:text-white'}`}>
              {profile?.attendanceRate?.toFixed(1)}%
            </h3>
          </div>
          <div className={`p-3 rounded-xl ${profile && profile.attendanceRate < 75 ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
            {profile && profile.attendanceRate < 75 ? <AlertTriangle size={24} /> : <BookOpen size={24} />}
          </div>
        </motion.div>

        {/* Level & XP */}
        <motion.div whileHover={{ y: -4 }} className="p-5 glass-panel rounded-2xl flex items-center justify-between shadow-premium dark:shadow-premium-dark">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">XP Level</span>
            <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">Level {profile?.level}</h3>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl font-extrabold text-lg">
            XP
          </div>
        </motion.div>
      </div>

      {/* Main Grid: Left chart, Right widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Study Time Analytics */}
        <div className="lg:col-span-2 p-6 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-800 dark:text-slate-100">Study Analytics</h3>
              <p className="text-xs text-slate-400 font-medium">Focus hours completed over the past week</p>
            </div>
            <span className="text-xs font-bold text-indigo-500 bg-indigo-500/10 px-2.5 py-1 rounded-full">Weekly overview</span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={studyHoursData}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1e293b', 
                    borderRadius: '16px', 
                    border: 'none', 
                    color: '#f8fafc',
                    fontSize: '12px'
                  }} 
                />
                <Area type="monotone" dataKey="hours" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorHours)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Today's Schedule */}
        <div className="p-6 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-extrabold text-slate-800 dark:text-slate-100">Today's Schedule</h3>
              <Calendar size={18} className="text-slate-400" />
            </div>
            
            <div className="space-y-3">
              {schedule.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No classes or study sessions scheduled today.</p>
              ) : (
                schedule.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-3 bg-slate-100/50 dark:bg-slate-800/40 rounded-2xl border-l-[4px]" style={{ borderColor: item.color }}>
                    <div className="flex-1 truncate">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{item.title}</h4>
                      <span className="text-[10px] text-slate-400 font-bold">{item.startTime} - {item.endTime}</span>
                    </div>
                    <span className="text-[10px] uppercase font-extrabold text-slate-500 bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded">
                      {item.type}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
          
          <button className="flex items-center justify-center gap-1 w-full text-xs font-bold text-indigo-500 hover:text-indigo-400 pt-4 mt-4 border-t border-slate-150 dark:border-slate-800">
            <span>View Full Timetable</span>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Lower Row Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Pending Assignments */}
        <div className="p-6 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark">
          <h3 className="text-md font-extrabold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2">
            <CheckCircle size={18} className="text-slate-400" />
            <span>Assignments ({assignments.length})</span>
          </h3>
          <div className="space-y-2">
            {assignments.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">All caught up! No pending assignments.</p>
            ) : (
              assignments.map((item) => (
                <div key={item.id} className="p-3 bg-slate-100/50 dark:bg-slate-800/30 rounded-2xl flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 truncate w-40">{item.title}</span>
                  <span className="text-[10px] text-rose-500 font-bold bg-rose-500/10 px-2 py-0.5 rounded-full">
                    Due 28 Jul
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Exams countdown */}
        <div className="p-6 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark">
          <h3 className="text-md font-extrabold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2">
            <Clock size={18} className="text-slate-400" />
            <span>Upcoming Exams ({exams.length})</span>
          </h3>
          <div className="space-y-2">
            {exams.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No exams scheduled.</p>
            ) : (
              exams.map((item) => (
                <div key={item.id} className="p-3 bg-slate-100/50 dark:bg-slate-800/30 rounded-2xl flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 truncate w-36">{item.subject}</span>
                  <span className="text-[10px] text-amber-500 font-bold bg-amber-500/10 px-2 py-0.5 rounded-full">
                    1 Aug
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Activity Log */}
        <div className="p-6 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark">
          <h3 className="text-md font-extrabold text-slate-800 dark:text-slate-100 mb-3">Recent Activity</h3>
          <div className="space-y-2">
            {activities.map((act, index) => (
              <div key={index} className="flex gap-2.5 items-start text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5"></span>
                <p className="text-slate-600 dark:text-slate-400 leading-normal">{act}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
