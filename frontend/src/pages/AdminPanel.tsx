import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { ShieldAlert, Users, Bell, CheckSquare, Activity, Check, RefreshCw } from 'lucide-react';

interface Student {
  id: number;
  username: string;
  email: string;
  role: string;
}

interface Note {
  id: number;
  title: string;
  folderName: string;
  fileUrl: string;
}

interface SystemMetrics {
  totalStudents: number;
  totalNotesUploaded: number;
  pendingApprovals: number;
  systemHealth: string;
  activeWebSocketSessions: number;
}

const AdminPanel: React.FC = () => {
  const { user } = useAuth();
  
  const [students, setStudents] = useState<Student[]>([]);
  const [pendingNotes, setPendingNotes] = useState<Note[]>([]);
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  // Notification blast form
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [sendingNotif, setSendingNotif] = useState(false);

  const fetchAdminData = () => {
    api.get('/admin/students').then(res => setStudents(res.data)).catch(() => {});
    api.get('/admin/notes/pending').then(res => setPendingNotes(res.data)).catch(() => {});
    api.get('/admin/metrics').then(res => {
      setMetrics(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleApproveNote = async (id: number) => {
    try {
      await api.post(`/admin/notes/${id}/approve`);
      fetchAdminData();
      alert("Note approved successfully!");
    } catch (err) {
      alert("Failed to approve note.");
    }
  };

  const handleNotificationBlast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle.trim() || !notifMessage.trim()) return;
    setSendingNotif(true);

    try {
      await api.post('/admin/notifications/blast', {
        title: notifTitle,
        message: notifMessage
      });
      alert("FCM Push notification blast delivered successfully!");
      setNotifTitle('');
      setNotifMessage('');
    } catch (err) {
      alert("Notification broadcast failed.");
    } finally {
      setSendingNotif(false);
    }
  };

  if (user?.role !== 'ADMIN') {
    return (
      <div className="p-6 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-3xl text-xs font-bold text-center">
        Access Denied. You do not have permissions to access the Admin Panel.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
          <ShieldAlert className="text-rose-500" />
          <span>System Administration Dashboard</span>
        </h1>
        <p className="text-slate-400 text-xs mt-1">Moderate notes files, monitor student telemetry logs, and push system announcements.</p>
      </div>

      {/* Metrics Row */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          <div className="p-5 glass-panel rounded-2xl flex items-center justify-between shadow-premium dark:shadow-premium-dark">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Registered Users</span>
              <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{metrics.totalStudents}</h3>
            </div>
            <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl">
              <Users size={20} />
            </div>
          </div>

          <div className="p-5 glass-panel rounded-2xl flex items-center justify-between shadow-premium dark:shadow-premium-dark">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Notes Library</span>
              <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{metrics.totalNotesUploaded}</h3>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
              <CheckSquare size={20} />
            </div>
          </div>

          <div className="p-5 glass-panel rounded-2xl flex items-center justify-between shadow-premium dark:shadow-premium-dark">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pending Approvals</span>
              <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{metrics.pendingApprovals}</h3>
            </div>
            <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl">
              <Bell size={20} />
            </div>
          </div>

          <div className="p-5 glass-panel rounded-2xl flex items-center justify-between shadow-premium dark:shadow-premium-dark">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">System Status</span>
              <h3 className="text-2xl font-extrabold text-slate-850 dark:text-emerald-500 mt-1">{metrics.systemHealth}</h3>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
              <Activity size={20} />
            </div>
          </div>
        </div>
      )}

      {/* Grid: Left lists, Right alert panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Moderate list */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Unmoderated note list */}
          <div className="p-5 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark">
            <h3 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2 mb-4">
              Notes Moderation Queue
            </h3>

            {pendingNotes.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No notes pending approval. All notes are moderated.</p>
            ) : (
              <div className="space-y-3">
                {pendingNotes.map((note) => (
                  <div key={note.id} className="p-3 bg-slate-100/50 dark:bg-slate-800/30 rounded-2xl flex justify-between items-center text-xs">
                    <div className="truncate w-64">
                      <h4 className="font-semibold text-slate-700 dark:text-slate-200 truncate">{note.title}</h4>
                      <span className="text-[9px] text-slate-500 font-semibold">{note.folderName}</span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApproveNote(note.id)}
                        className="p-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[10px] font-bold"
                        aria-label="Approve Note"
                      >
                        <Check size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Student details */}
          <div className="p-5 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark">
            <h3 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2 mb-4">
              Student Directory List
            </h3>

            <div className="space-y-2">
              {students.map((student) => (
                <div key={student.id} className="p-3 bg-slate-100/50 dark:bg-slate-800/30 rounded-2xl flex justify-between items-center text-xs">
                  <div>
                    <h4 className="font-semibold text-slate-700 dark:text-slate-200">{student.username}</h4>
                    <p className="text-[10px] text-slate-400 font-medium">{student.email}</p>
                  </div>
                  <span className="text-[9px] font-extrabold text-indigo-500 bg-indigo-500/10 px-2.5 py-1 rounded-full uppercase">
                    {student.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Global FCM alert */}
        <div className="p-6 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark h-fit">
          <h3 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2 mb-4">
            Push Notification Blast
          </h3>
          <p className="text-slate-400 text-[10px] leading-relaxed mb-4">
            Broadcast emergency alerts, assignment deadlines, or scheduled system updates directly to student devices via Firebase Cloud Messaging.
          </p>

          <form onSubmit={handleNotificationBlast} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Alert Title</label>
              <input
                type="text"
                required
                value={notifTitle}
                onChange={(e) => setNotifTitle(e.target.value)}
                placeholder="e.g. Server Maintenance Alert"
                className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Alert Message</label>
              <textarea
                required
                value={notifMessage}
                onChange={(e) => setNotifMessage(e.target.value)}
                placeholder="Systems will be offline between 2AM and 4AM."
                className="w-full h-24 px-4 py-2 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-white focus:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={sendingNotif || !notifTitle.trim() || !notifMessage.trim()}
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl text-xs font-bold transition-all border-b-[4px] border-rose-800 active:translate-y-[2px]"
            >
              {sendingNotif ? 'Delivering...' : 'Broadcast FCM Blast'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
