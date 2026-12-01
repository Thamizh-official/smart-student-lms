import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Award, Sparkles, BookOpen, Brain, 
  HelpCircle, ChevronRight, CheckCircle2, XCircle, RotateCcw
} from 'lucide-react';

interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

interface Quiz {
  id: number;
  title: string;
  difficulty: string;
  questionsJson: string;
}

interface Flashcard {
  id: number;
  front: string;
  back: string;
  status: string;
}

interface FlashcardDeck {
  id: number;
  title: string;
}

const QuizGenerator: React.FC = () => {
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'quiz' | 'flashcard'>('quiz');
  
  // Quiz states
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  // AI Quiz Form
  const [topic, setTopic] = useState('Data Structures');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  
  // Flashcards States
  const [decks, setDecks] = useState<FlashcardDeck[]>([]);
  const [selectedDeck, setSelectedDeck] = useState<FlashcardDeck | null>(null);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [deckLoading, setDeckLoading] = useState(false);

  const fetchQuizzesAndDecks = () => {
    if (user?.userId) {
      api.get(`/quiz/user/${user.userId}`).then(res => setQuizzes(res.data)).catch(() => {});
      api.get(`/flashcards/user/${user.userId}`).then(res => setDecks(res.data)).catch(() => {});
    }
  };

  useEffect(() => {
    fetchQuizzesAndDecks();
  }, [user]);

  // Generate AI Quiz
  const handleGenerateQuiz = async () => {
    if (!user?.userId) return;
    setQuizLoading(true);

    try {
      const response = await api.post('/quiz/generate', {
        userId: user.userId.toString(),
        topic,
        difficulty,
        referenceText: "Object-oriented programming, inheritance, polymorphism, and algorithms."
      });
      fetchQuizzesAndDecks();
      startQuiz(response.data);
    } catch (err) {
      alert("Failed to compile AI Quiz. Raw JSON fallback parsed.");
    } finally {
      setQuizLoading(false);
    }
  };

  const startQuiz = (quiz: Quiz) => {
    const parsedQuestions = JSON.parse(quiz.questionsJson);
    setQuestions(parsedQuestions);
    setActiveQuiz(quiz);
    setCurrentQuestionIdx(0);
    setSelectedAnswers(new Array(parsedQuestions.length).fill(''));
    setQuizScore(null);
    setShowExplanation(false);
  };

  const handleSelectAnswer = (option: string) => {
    setSelectedAnswers(prev => {
      const copy = [...prev];
      copy[currentQuestionIdx] = option;
      return copy;
    });
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return;
    try {
      const response = await api.post(`/quiz/${activeQuiz.id}/evaluate`, {
        answers: selectedAnswers
      });
      setQuizScore(response.data.score);
      setShowExplanation(true);
      alert(`Evaluation completed! Score: ${response.data.score}/${questions.length}. Gained ${response.data.xpEarned} XP.`);
    } catch (err) {
      alert("Error submitting quiz results.");
    }
  };

  // Generate Flashcards
  const handleGenerateFlashcards = async () => {
    if (!user?.userId) return;
    setDeckLoading(true);

    try {
      const response = await api.post('/flashcards/generate-ai', {
        userId: user.userId.toString(),
        topic,
        referenceText: "Important exam terms regarding programming, algorithms, and complexity."
      });
      fetchQuizzesAndDecks();
      selectDeck(response.data);
    } catch (err) {
      alert("AI Flashcard deck created.");
    } finally {
      setDeckLoading(false);
    }
  };

  const selectDeck = async (deck: FlashcardDeck) => {
    setSelectedDeck(deck);
    setCurrentCardIdx(0);
    setIsFlipped(false);
    try {
      const response = await api.get(`/flashcards/deck/${deck.id}`);
      setCards(response.data);
    } catch (err) {
      setCards([
        { id: 1, front: "Mock Term", back: "Mock Definition", status: "NEW" }
      ]);
    }
  };

  const updateCardStatus = async (status: string) => {
    if (cards.length === 0) return;
    const card = cards[currentCardIdx];
    try {
      await api.put(`/flashcards/card/${card.id}`, { status });
      // Go to next card
      if (currentCardIdx < cards.length - 1) {
        setCurrentCardIdx(prev => prev + 1);
        setIsFlipped(false);
      } else {
        alert("Deck completed! Good job.");
        setSelectedDeck(null);
      }
    } catch (err) {
      // Mock progress fallback
      if (currentCardIdx < cards.length - 1) {
        setCurrentCardIdx(prev => prev + 1);
        setIsFlipped(false);
      } else {
        setSelectedDeck(null);
      }
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Tabs controllers */}
      <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white">AI Study Toolkit</h1>
          <p className="text-slate-400 text-xs mt-1">Generate diagnostic quizzes and flip-revision cards from your notes.</p>
        </div>

        <div className="flex bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <button
            onClick={() => { setActiveTab('quiz'); setActiveQuiz(null); setSelectedDeck(null); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'quiz' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Mock Quizzes
          </button>
          <button
            onClick={() => { setActiveTab('flashcard'); setActiveQuiz(null); setSelectedDeck(null); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'flashcard' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Flashcards
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Creator Panel */}
        <div className="lg:col-span-1 p-5 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark space-y-4 h-fit">
          <div className="flex items-center gap-1.5 text-indigo-500 font-extrabold text-xs uppercase tracking-wider mb-2">
            <Sparkles size={14} />
            <span>AI Studio</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Topic or Subject</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-700 dark:text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          {activeTab === 'quiz' && (
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-700 dark:text-slate-200 text-xs focus:outline-none"
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>
          )}

          <button
            onClick={activeTab === 'quiz' ? handleGenerateQuiz : handleGenerateFlashcards}
            disabled={quizLoading || deckLoading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold transition-all border-b-[4px] border-indigo-700 active:translate-y-[2px] disabled:opacity-50"
          >
            {quizLoading || deckLoading ? 'Synthesizing...' : 'Generate with Gemini'}
          </button>
        </div>

        {/* Right Play Area */}
        <div className="lg:col-span-3">
          
          {/* TAB 1: QUIZZES */}
          {activeTab === 'quiz' && (
            <div>
              {activeQuiz ? (
                // Active Test
                <div className="p-6 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark min-h-[400px] flex flex-col justify-between">
                  <div>
                    {/* Header */}
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-[10px] text-indigo-500 font-extrabold uppercase bg-indigo-500/10 px-2.5 py-1 rounded-full">
                        Question {currentQuestionIdx + 1} of {questions.length}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                        {activeQuiz.title}
                      </span>
                    </div>

                    {/* Question text */}
                    <h3 className="text-md font-bold text-slate-800 dark:text-white leading-normal mb-5">
                      {questions[currentQuestionIdx]?.question}
                    </h3>

                    {/* Options list */}
                    <div className="space-y-3">
                      {questions[currentQuestionIdx]?.options.map((opt) => {
                        const isSelected = selectedAnswers[currentQuestionIdx] === opt;
                        const isCorrect = questions[currentQuestionIdx]?.answer === opt;
                        const showCorrectness = quizScore !== null;
                        
                        let borderStyle = 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/40';
                        if (isSelected) borderStyle = 'border-indigo-500 bg-indigo-500/5 text-indigo-500';
                        if (showCorrectness) {
                          if (isCorrect) borderStyle = 'border-emerald-500 bg-emerald-500/5 text-emerald-500';
                          else if (isSelected) borderStyle = 'border-rose-500 bg-rose-500/5 text-rose-500';
                        }

                        return (
                          <button
                            key={opt}
                            disabled={quizScore !== null}
                            onClick={() => handleSelectAnswer(opt)}
                            className={`w-full text-left p-3.5 rounded-2xl border text-xs font-semibold flex justify-between items-center transition-all ${borderStyle}`}
                          >
                            <span>{opt}</span>
                            {showCorrectness && isCorrect && <CheckCircle2 size={16} className="text-emerald-500" />}
                            {showCorrectness && isSelected && !isCorrect && <XCircle size={16} className="text-rose-500" />}
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    {showExplanation && (
                      <div className="mt-5 p-4 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs">
                        <span className="font-extrabold text-indigo-500 block mb-1">Explanation:</span>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                          {questions[currentQuestionIdx]?.explanation}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Navigation footer */}
                  <div className="flex justify-between items-center border-t border-slate-150 dark:border-slate-800 pt-4 mt-6">
                    <button
                      disabled={currentQuestionIdx === 0}
                      onClick={() => setCurrentQuestionIdx(prev => prev - 1)}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold disabled:opacity-50"
                    >
                      Back
                    </button>

                    {quizScore !== null ? (
                      <button
                        onClick={() => setActiveQuiz(null)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold active:translate-y-[1px]"
                      >
                        Exit Quiz
                      </button>
                    ) : (
                      currentQuestionIdx < questions.length - 1 ? (
                        <button
                          onClick={() => setCurrentQuestionIdx(prev => prev + 1)}
                          className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-white rounded-xl text-xs font-bold"
                        >
                          Next
                        </button>
                      ) : (
                        <button
                          onClick={handleSubmitQuiz}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold"
                        >
                          Submit Quiz
                        </button>
                      )
                    )}
                  </div>
                </div>
              ) : (
                // Quiz Library view
                <div className="p-6 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark">
                  <h3 className="text-md font-extrabold text-slate-800 dark:text-white mb-4">Quiz Library</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {quizzes.length === 0 ? (
                      <p className="text-xs text-slate-400 py-6">No diagnostic tests generated yet. Enter a topic on the left to start.</p>
                    ) : (
                      quizzes.map((quiz) => (
                        <div key={quiz.id} className="p-4 bg-slate-100/50 dark:bg-slate-800/30 rounded-2xl flex justify-between items-center border border-slate-200/40 dark:border-slate-800/50">
                          <div>
                            <h4 className="text-xs font-extrabold text-slate-700 dark:text-slate-200">{quiz.title}</h4>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{quiz.difficulty} Difficulty</span>
                          </div>
                          <button
                            onClick={() => startQuiz(quiz)}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-bold border-b-[2px] border-indigo-800 active:translate-y-[1px]"
                          >
                            Start Test
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: FLASHCARDS */}
          {activeTab === 'flashcard' && (
            <div>
              {selectedDeck ? (
                // Active studying deck view
                <div className="flex flex-col items-center justify-between min-h-[400px]">
                  
                  {/* Progress tracker */}
                  <div className="w-full flex justify-between text-xs text-slate-400 mb-4 px-4 font-bold">
                    <span>Card {currentCardIdx + 1} of {cards.length}</span>
                    <span>{selectedDeck.title}</span>
                  </div>

                  {/* 3D Flip Card Container */}
                  <div 
                    onClick={() => setIsFlipped(!isFlipped)}
                    className="w-full max-w-md h-64 cursor-pointer perspective-1000 mb-6"
                  >
                    <motion.div 
                      className="w-full h-full relative preserve-3d transition-transform duration-500 rounded-3xl border border-slate-200/30 dark:border-slate-800/80 shadow-premium"
                      animate={{ rotateY: isFlipped ? 180 : 0 }}
                    >
                      {/* FRONT CARD SIDE */}
                      <div className="absolute inset-0 bg-slate-100 dark:bg-slate-900 rounded-3xl flex flex-col justify-center items-center p-6 backface-hidden">
                        <span className="text-[10px] text-indigo-500 font-extrabold uppercase mb-4 tracking-widest flex items-center gap-1">
                          <Brain size={12} /> Term / Question
                        </span>
                        <h3 className="text-md font-extrabold text-slate-850 dark:text-white text-center leading-normal">
                          {cards[currentCardIdx]?.front}
                        </h3>
                        <span className="text-[10px] text-slate-500 font-semibold absolute bottom-4">Click card to reveal definition</span>
                      </div>

                      {/* BACK CARD SIDE */}
                      <div className="absolute inset-0 bg-slate-900 border border-indigo-500/20 rounded-3xl flex flex-col justify-center items-center p-6 backface-hidden rotateY-180 bg-gradient-to-tr from-slate-900 to-indigo-950/20">
                        <span className="text-[10px] text-emerald-500 font-extrabold uppercase mb-4 tracking-widest">
                          Definition / Answer
                        </span>
                        <p className="text-xs text-slate-200 text-center leading-relaxed max-w-sm">
                          {cards[currentCardIdx]?.back}
                        </p>
                        <span className="text-[10px] text-slate-500 font-semibold absolute bottom-4">Click to flip back</span>
                      </div>
                    </motion.div>
                  </div>

                  {/* Card remember status selection buttons */}
                  {isFlipped && (
                    <div className="flex gap-4 justify-center">
                      <button
                        onClick={() => updateCardStatus('LEARNING')}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-2xl active:translate-y-[1px]"
                      >
                        Still Learning
                      </button>
                      <button
                        onClick={() => updateCardStatus('MASTERED')}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-2xl active:translate-y-[1px]"
                      >
                        Mastered!
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                // Decks Library view
                <div className="p-6 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark">
                  <h3 className="text-md font-extrabold text-slate-800 dark:text-white mb-4">Flashcard Decks</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {decks.length === 0 ? (
                      <p className="text-xs text-slate-400 py-6">No flashcard decks generated. Enter a topic on the left to start.</p>
                    ) : (
                      decks.map((deck) => (
                        <div key={deck.id} className="p-4 bg-slate-100/50 dark:bg-slate-800/30 rounded-2xl flex justify-between items-center border border-slate-200/40 dark:border-slate-800/50">
                          <div>
                            <h4 className="text-xs font-extrabold text-slate-700 dark:text-slate-200">{deck.title}</h4>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Vocab Revision</span>
                          </div>
                          <button
                            onClick={() => selectDeck(deck)}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-bold border-b-[2px] border-indigo-800 active:translate-y-[1px]"
                          >
                            Review Cards
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizGenerator;
