import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { GraduationCap, Award, BookOpen, Plus, Trash2, HelpCircle } from 'lucide-react';

interface AcademicMark {
  id: number;
  semester: number;
  subject: string;
  marks: number;
  maxMarks: number;
  gpa: number;
  credits: number;
}

interface PredictionData {
  averagePercentage: number;
  prediction: string;
  academicRiskLevel: string;
}

const AcademicMarksPage: React.FC = () => {
  const { user } = useAuth();
  
  const [marks, setMarks] = useState<AcademicMark[]>([]);
  const [prediction, setPrediction] = useState<PredictionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form State
  const [subject, setSubject] = useState('');
  const [semester, setSemester] = useState(1);
  const [score, setScore] = useState(85);
  const [maxMarks, setMaxMarks] = useState(100);
  const [credits, setCredits] = useState(3);

  const fetchAcademicData = () => {
    if (user?.userId) {
      api.get(`/academic/user/${user.userId}`).then(res => {
        setMarks(res.data);
        setLoading(false);
      }).catch(() => setLoading(false));

      api.get(`/academic/predict/${user.userId}`).then(res => setPrediction(res.data)).catch(() => {});
    }
  };

  useEffect(() => {
    fetchAcademicData();
  }, [user]);

  const handleAddMark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.userId || !subject.trim()) return;

    try {
      await api.post('/academic', {
        userId: user.userId,
        semester,
        subject,
        marks: score,
        maxMarks,
        credits
      });
      fetchAcademicData();
      setShowAddForm(false);
      setSubject('');
    } catch (err) {
      alert("Failed to save grade mark entry.");
    }
  };

  const handleDeleteMark = async (id: number) => {
    try {
      await api.delete(`/academic/${id}`);
      fetchAcademicData();
    } catch (err) {
      alert("Failed to delete entry.");
    }
  };

  // Compute stats locally for fallback/offline
  const totalCredits = marks.reduce((sum, m) => sum + m.credits, 0);
  const weightedGpa = marks.reduce((sum, m) => sum + (m.gpa * m.credits), 0);
  const overallCgpa = totalCredits > 0 ? (weightedGpa / totalCredits) : 4.0;

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
            <GraduationCap className="text-indigo-500" />
            <span>Academic Performance Tracker</span>
          </h1>
          <p className="text-slate-400 text-xs mt-1">Calculate semester GPA, review CGPA weights, and check AI-predicted grade trends.</p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-bold border-b-[4px] border-emerald-800 active:translate-y-[2px] transition-all"
        >
          <Plus size={14} />
          <span>Add Course Grade</span>
        </button>
      </div>

      {/* Grid panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left lists */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Add Form */}
          {showAddForm && (
            <div className="p-5 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark">
              <h3 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2 mb-4">
                Record Course Grade
              </h3>

              <form onSubmit={handleAddMark} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Course Name</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Algorithms Design"
                    className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Sem</label>
                    <input
                      type="number"
                      min="1"
                      max="8"
                      value={semester}
                      onChange={(e) => setSemester(Number(e.target.value))}
                      className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Score</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={score}
                      onChange={(e) => setScore(Number(e.target.value))}
                      className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Credits</label>
                    <input
                      type="number"
                      min="1"
                      max="6"
                      value={credits}
                      onChange={(e) => setCredits(Number(e.target.value))}
                      className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-white"
                    />
                  </div>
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
                    Save Grade
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Grades Table */}
          <div className="p-5 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark overflow-hidden">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-white mb-4">Semester Course Gradebooks</h3>

            {loading ? (
              <p className="text-xs text-slate-400">Loading academic details...</p>
            ) : marks.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No grades logged yet. Click Add Course Grade to record your semester scores.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-150 dark:border-slate-855 text-slate-400 uppercase font-bold tracking-wider">
                      <th className="py-2.5">Subject</th>
                      <th className="py-2.5">Sem</th>
                      <th className="py-2.5">Score</th>
                      <th className="py-2.5">Credits</th>
                      <th className="py-2.5">GPA</th>
                      <th className="py-2.5"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {marks.map((item) => (
                      <tr key={item.id} className="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-100/50 dark:hover:bg-slate-800/10">
                        <td className="py-3 font-semibold text-slate-700 dark:text-slate-200">{item.subject}</td>
                        <td className="py-3 text-slate-400">{item.semester}</td>
                        <td className="py-3 text-slate-400">{item.marks} / {item.maxMarks}</td>
                        <td className="py-3 text-slate-400">{item.credits}</td>
                        <td className="py-3 font-bold text-indigo-500">{item.gpa?.toFixed(2)}</td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => handleDeleteMark(item.id)}
                            className="p-1 hover:text-rose-500 text-slate-500 transition-colors"
                            aria-label="Delete entry"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right side stats panels */}
        <div className="space-y-6">
          
          {/* CGPA Summary Widget */}
          <div className="p-6 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark flex flex-col items-center text-center">
            <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-full mb-3">
              <Award size={32} />
            </div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Calculated CGPA</span>
            <h3 className="text-4xl font-extrabold text-indigo-500 my-2">{overallCgpa.toFixed(2)}</h3>
            <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
              Based on {totalCredits} total credits and {marks.length} completed course units.
            </p>
          </div>

          {/* AI Grade prediction details */}
          {prediction && (
            <div className="p-6 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-violet-500 font-extrabold uppercase bg-violet-500/10 px-2.5 py-1 rounded-full">
                  AI Prediction
                </span>
                
                <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded ${
                  prediction.academicRiskLevel === 'LOW' 
                    ? 'bg-emerald-500/10 text-emerald-500' 
                    : prediction.academicRiskLevel === 'MEDIUM'
                    ? 'bg-amber-500/10 text-amber-500'
                    : 'bg-rose-500/10 text-rose-500'
                }`}>
                  {prediction.academicRiskLevel} Risk
                </span>
              </div>

              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-semibold">
                {prediction.prediction}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AcademicMarksPage;
