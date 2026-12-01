import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Briefcase, Sparkles, Award, FileText, CheckCircle2, ChevronRight, RefreshCw } from 'lucide-react';

interface CareerData {
  id?: number;
  atsScore: number;
  resumeText: string;
  careerPathSuggestions: string;
}

interface AptitudeQuestion {
  id: number;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

const CareerHub: React.FC = () => {
  const { user } = useAuth();
  
  const [career, setCareer] = useState<CareerData | null>(null);
  const [resumeText, setResumeText] = useState('');
  const [atsLoading, setAtsLoading] = useState(false);
  
  // Aptitude state
  const [questions, setQuestions] = useState<AptitudeQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [showAptitudeExpl, setShowAptitudeExpl] = useState<Record<number, boolean>>({});

  const fetchCareerDetails = () => {
    if (user?.userId) {
      api.get(`/career/user/${user.userId}`).then(res => {
        setCareer(res.data);
        if (res.data.resumeText) setResumeText(res.data.resumeText);
      }).catch(() => {});

      api.get('/career/aptitude').then(res => setQuestions(res.data)).catch(() => {});
    }
  };

  useEffect(() => {
    fetchCareerDetails();
  }, [user]);

  const handleScoreResume = async () => {
    if (!resumeText.trim() || !user?.userId) return;
    setAtsLoading(true);

    try {
      const response = await api.post('/career/resume', {
        userId: user.userId.toString(),
        resumeText
      });
      setCareer(response.data);
      alert("ATS Evaluation complete! Gained AI optimization insights.");
    } catch (err) {
      alert("ATS evaluation failed.");
    } finally {
      setAtsLoading(false);
    }
  };

  const selectAptitudeAnswer = (qId: number, option: string) => {
    setSelectedAnswers(prev => ({ ...prev, [qId]: option }));
    setShowAptitudeExpl(prev => ({ ...prev, [qId]: true }));
  };

  return (
    <div className="space-y-6">
      
      {/* Welcome info */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
          <Briefcase className="text-indigo-500" />
          <span>Placement Career Hub</span>
        </h1>
        <p className="text-slate-400 text-xs mt-1">Optimize your resume against ATS scanner criteria and take mock aptitude preparation tests.</p>
      </div>

      {/* Grid: Resume Evaluator on Left, Practice Tests on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Resume evaluator */}
        <div className="p-6 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark flex flex-col justify-between h-full">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <FileText size={16} className="text-indigo-500" />
                <span>Resume ATS Evaluator</span>
              </h3>
              
              {career && career.atsScore > 0 && (
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  career.atsScore >= 80 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                }`}>
                  ATS Score: {career.atsScore}%
                </span>
              )}
            </div>

            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your plain text resume details here (Skills, Experience, Projects)..."
              className="w-full h-44 px-4 py-3 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500 resize-none"
            />

            {career?.careerPathSuggestions && (
              <div className="mt-4 p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl text-xs">
                <span className="font-bold text-indigo-500 block mb-1">Gemini ATS Feedback:</span>
                <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {career.careerPathSuggestions}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={handleScoreResume}
            disabled={atsLoading || !resumeText.trim()}
            className="w-full mt-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold transition-all border-b-[4px] border-indigo-700 active:translate-y-[2px] disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            {atsLoading ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
            <span>{atsLoading ? 'Evaluating Resume...' : 'Analyze ATS Score'}</span>
          </button>
        </div>

        {/* Aptitude mock practice tests */}
        <div className="p-6 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark space-y-4">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <Award size={16} className="text-indigo-500" />
            <span>Placement Aptitude Practice</span>
          </h3>

          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
            {questions.map((q, qIndex) => {
              const selectedOpt = selectedAnswers[q.id];
              const showExplanation = showAptitudeExpl[q.id];

              return (
                <div key={q.id} className="p-4 bg-slate-100/50 dark:bg-slate-800/30 rounded-2xl border border-slate-250/20">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2 leading-relaxed">
                    Q{qIndex + 1}: {q.question}
                  </h4>

                  <div className="grid grid-cols-2 gap-2">
                    {q.options.map((opt) => {
                      const isSelected = selectedOpt === opt;
                      const isCorrect = q.answer === opt;

                      let btnStyle = 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-850';
                      if (isSelected) {
                        btnStyle = isCorrect ? 'border-emerald-500 bg-emerald-500/5 text-emerald-500' : 'border-rose-500 bg-rose-500/5 text-rose-500';
                      } else if (showExplanation && isCorrect) {
                        btnStyle = 'border-emerald-500 bg-emerald-500/5 text-emerald-500';
                      }

                      return (
                        <button
                          key={opt}
                          onClick={() => selectAptitudeAnswer(q.id, opt)}
                          disabled={!!selectedOpt}
                          className={`text-left p-2 rounded-xl border text-[10px] font-semibold transition-all ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {showExplanation && (
                    <div className="mt-2.5 text-[9px] text-slate-500 border-t border-slate-150 dark:border-slate-800 pt-2 leading-relaxed">
                      <span className="font-extrabold text-indigo-500">Explanation:</span> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CareerHub;
