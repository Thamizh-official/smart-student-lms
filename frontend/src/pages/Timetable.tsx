import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Calendar, Plus, Sparkles, Trash2, Clock } from 'lucide-react';

interface TimetableEvent {
  id: number;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  dayOfWeek: string;
  type: string;
  color: string;
}

const Timetable: React.FC = () => {
  const { user } = useAuth();
  
  const [events, setEvents] = useState<TimetableEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);

  // New Event Form State
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [dayOfWeek, setDayOfWeek] = useState('MONDAY');
  const [type, setType] = useState('CLASS');
  const [color, setColor] = useState('#3B82F6');
  const [description, setDescription] = useState('');

  // AI Generator Form State
  const [aiSubjects, setAiSubjects] = useState('Mathematics, Computer Science, Physics');
  const [aiWeakAreas, setAiWeakAreas] = useState('Calculus limits, Binary trees, Electrostatics');
  const [aiHours, setAiHours] = useState('4');
  const [aiGenerating, setAiGenerating] = useState(false);

  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

  const fetchEvents = () => {
    if (user?.userId) {
      api.get(`/timetable/user/${user.userId}`)
        .then((res) => {
          setEvents(res.data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [user]);

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.userId) return;

    const payload = {
      userId: user.userId,
      title,
      startTime: startTime + ":00",
      endTime: endTime + ":00",
      dayOfWeek,
      type,
      color,
      description
    };

    try {
      await api.post('/timetable', payload);
      fetchEvents();
      setShowAddModal(false);
      // Reset Form
      setTitle('');
      setDescription('');
    } catch (err) {
      alert("Failed to save event.");
    }
  };

  const handleDeleteEvent = async (id: number) => {
    try {
      await api.delete(`/timetable/${id}`);
      fetchEvents();
    } catch (err) {
      alert("Failed to delete event.");
    }
  };

  const handleGenerateAiTimetable = async () => {
    if (!user?.userId) return;
    setAiGenerating(true);

    try {
      const response = await api.post(`/timetable/generate-ai/${user.userId}`, {
        subjects: aiSubjects,
        weakAreas: aiWeakAreas,
        targetHours: aiHours
      });
      alert(response.data.message || "AI timetable generated!");
      setEvents(response.data.timetable);
      setShowAiModal(false);
    } catch (err) {
      alert("AI generator failed to parse or return output. Please try again.");
    } finally {
      setAiGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header controls */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white">Study Calendar Timetable</h1>
          <p className="text-slate-400 text-xs mt-1">Manage lectures, exams, and auto-generated study intervals.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAiModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-2xl text-xs font-bold shadow-md shadow-indigo-600/10 transition-all border-b-[4px] border-indigo-800 active:translate-y-[2px]"
          >
            <Sparkles size={14} />
            <span>AI Scheduler</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-bold border-b-[4px] border-emerald-800 active:translate-y-[2px] transition-all"
          >
            <Plus size={14} />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {/* Timetable Weekly Grid Layout */}
      {loading ? (
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {days.map((day) => {
            const dayEvents = events.filter((e) => e.dayOfWeek === day);
            return (
              <div key={day} className="p-4 glass-panel rounded-2xl shadow-premium dark:shadow-premium-dark flex flex-col min-h-[300px]">
                <h3 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
                  {day.substring(0, 3)}
                </h3>

                <div className="space-y-3 flex-1">
                  {dayEvents.length === 0 ? (
                    <div className="h-full flex items-center justify-center">
                      <span className="text-[10px] text-slate-400 font-bold">Free Day</span>
                    </div>
                  ) : (
                    dayEvents.map((item) => (
                      <div
                        key={item.id}
                        className="p-2.5 rounded-xl text-xs flex flex-col justify-between border-l-[4px] group relative hover:shadow-md transition-shadow bg-slate-100/50 dark:bg-slate-800/40"
                        style={{ borderColor: item.color }}
                      >
                        <div>
                          <div className="flex justify-between items-start">
                            <h4 className="font-extrabold text-slate-700 dark:text-slate-200 leading-tight truncate w-24">
                              {item.title}
                            </h4>
                            <button
                              onClick={() => handleDeleteEvent(item.id)}
                              className="text-slate-400 hover:text-rose-500 hidden group-hover:block transition-colors"
                              aria-label="Delete Event"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                          <span className="text-[10px] text-slate-400 font-medium flex items-center gap-0.5 mt-1">
                            <Clock size={10} />
                            {item.startTime.substring(0, 5)} - {item.endTime.substring(0, 5)}
                          </span>
                        </div>
                        {item.description && (
                          <p className="text-[9px] text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Manual Add Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-4">Add Timetable Event</h3>
            
            <form onSubmit={handleAddEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Event Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Mathematics Lecture"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-2xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Start Time</label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-2xl text-slate-200 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">End Time</label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-2xl text-slate-200 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Day of Week</label>
                  <select
                    value={dayOfWeek}
                    onChange={(e) => setDayOfWeek(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-2xl text-slate-200 text-sm focus:outline-none"
                  >
                    {days.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Event Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-2xl text-slate-200 text-sm focus:outline-none"
                  >
                    <option value="CLASS">Class Lecture</option>
                    <option value="STUDY">Self Study</option>
                    <option value="EXAM">Exam Session</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Category Color</label>
                <div className="flex gap-2">
                  {['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setColor(hex)}
                      className={`w-6 h-6 rounded-full border-2 ${color === hex ? 'border-white' : 'border-transparent'}`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Additional study targets..."
                  className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-2xl text-slate-200 text-xs h-20 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold"
                >
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Timetable Generator Modal */}
      {showAiModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center gap-2 text-violet-400 mb-2">
              <Sparkles size={20} />
              <h3 className="text-lg font-bold text-white">AI Study Schedule Synthesis</h3>
            </div>
            <p className="text-slate-400 text-xs leading-normal mb-4">
              Enter your current subjects and weak conceptual areas. Gemini will synthesize a balanced weekly schedule focusing on revision priorities.
            </p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Target Subjects</label>
                <input
                  type="text"
                  value={aiSubjects}
                  onChange={(e) => setAiSubjects(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-2xl text-slate-200 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Weak Chapters / Concepts</label>
                <input
                  type="text"
                  value={aiWeakAreas}
                  onChange={(e) => setAiWeakAreas(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-2xl text-slate-200 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Target Study Hours / Day</label>
                <input
                  type="number"
                  value={aiHours}
                  onChange={(e) => setAiHours(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-2xl text-slate-200 text-sm focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  disabled={aiGenerating}
                  onClick={() => setShowAiModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGenerateAiTimetable}
                  disabled={aiGenerating}
                  className="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg disabled:opacity-50"
                >
                  {aiGenerating ? 'Synthesizing...' : 'Generate with Gemini'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Timetable;
