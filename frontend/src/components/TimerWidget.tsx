import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Play, Pause, RotateCcw, Timer, Award, Minus } from 'lucide-react';

const TimerWidget: React.FC = () => {
  const { user } = useAuth();
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [customMinutes, setCustomMinutes] = useState(25);
  const [isMinimized, setIsMinimized] = useState(false);
  const intervalRef = useRef<any>(null);

  // Position coordinates for draggability (default at bottom-left next to sidebar)
  const [position, setPosition] = useState({ x: 280, y: window.innerHeight - 220 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ startX: 0, startY: 0, posX: 0, posY: 0 });

  // Recalculate coordinates if screen size changes
  useEffect(() => {
    const handleResize = () => {
      setPosition((prev) => ({
        x: Math.min(prev.x, window.innerWidth - 280),
        y: Math.min(prev.y, window.innerHeight - 220)
      }));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    // Don't start dragging if clicking on form controls, inputs, buttons, range sliders
    if (
      target.tagName === 'BUTTON' || 
      target.tagName === 'INPUT' || 
      target.closest('button') || 
      target.closest('input') || 
      target.closest('a')
    ) {
      return;
    }
    
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      posX: position.x,
      posY: position.y
    };
    e.preventDefault();
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      
      // Keep boundaries inside screen viewport
      const nextX = Math.max(10, Math.min(window.innerWidth - 280, dragRef.current.posX + dx));
      const nextY = Math.max(10, Math.min(window.innerHeight - 220, dragRef.current.posY + dy));
      
      setPosition({ x: nextX, y: nextY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  // Clean interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const handleStartPause = () => {
    if (isRunning) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setIsRunning(false);
    } else {
      setIsRunning(true);
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            setIsRunning(false);
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  const handleReset = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRunning(false);
    setTimeLeft((isBreak ? 5 : customMinutes) * 60);
  };

  const handleTimerComplete = () => {
    // Play alert sound mock
    console.log("Timer completed!");
    
    if (!isBreak) {
      // Log Pomodoro focus session to backend
      if (user?.userId) {
        api.post('/pomodoro', {
          userId: user.userId,
          focusDuration: customMinutes,
          breakDuration: 5
        })
        .then(() => {
          alert(`Great job! Focus session of ${customMinutes} minutes completed. You've earned 20 XP!`);
          // Shift to short break
          setIsBreak(true);
          setTimeLeft(5 * 60);
        })
        .catch(() => {});
      }
    } else {
      // Shift back to focus mode
      alert("Break is over! Time to focus.");
      setIsBreak(false);
      setTimeLeft(customMinutes * 60);
    }
  };

  const handleCustomChange = (mins: number) => {
    setCustomMinutes(mins);
    if (!isRunning) {
      setTimeLeft(mins * 60);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (isMinimized) {
    return (
      <button
        onClick={() => setIsMinimized(false)}
        className="fixed bottom-6 right-6 z-50 p-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-premium transition-all hover:scale-105 duration-200 glow-indigo flex items-center justify-center border border-indigo-500/30"
        title="Open Focus Timer"
      >
        <Timer size={20} className={isRunning ? "animate-spin" : "animate-pulse"} style={{ animationDuration: isRunning ? '6s' : '2s' }} />
      </button>
    );
  }

  return (
    <div 
      onMouseDown={handleMouseDown}
      style={{ left: `${position.x}px`, top: `${position.y}px`, position: 'fixed' }}
      className={`z-50 glass-panel dark:bg-slate-900/90 rounded-2xl shadow-premium border border-indigo-500/20 p-4 w-64 text-center glow-indigo select-none cursor-grab active:cursor-grabbing ${isDragging ? 'cursor-grabbing border-indigo-500/50 scale-[1.01]' : 'transition-all duration-100'}`}
    >
      <div className="flex items-center justify-between mb-2 pb-1 border-b border-slate-100/10 pointer-events-none">
        <span className="flex items-center gap-1 text-xs font-bold text-indigo-500 uppercase tracking-wider">
          <Timer size={14} />
          {isBreak ? 'Break Session' : 'Focus Session'}
        </span>
        <div className="flex items-center gap-2 pointer-events-auto">
          <span className="text-[10px] text-slate-400 font-bold pointer-events-none">Aegis Timer</span>
          <button 
            onClick={() => setIsMinimized(true)}
            onMouseDown={(e) => e.stopPropagation()} // Prevent dragging when clicking minimize
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded transition-colors cursor-default"
            title="Minimize Timer"
          >
            <Minus size={14} />
          </button>
        </div>
      </div>

      {/* Time Display */}
      <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white font-mono tracking-tight my-2">
        {formatTime(timeLeft)}
      </h3>

      {/* Control Buttons */}
      <div className="flex justify-center gap-3 mt-3">
        <button
          onClick={handleStartPause}
          className={`p-2 rounded-full font-bold text-white transition-colors ${
            isRunning ? 'bg-amber-500 hover:bg-amber-600' : 'bg-indigo-600 hover:bg-indigo-700'
          }`}
          aria-label={isRunning ? 'Pause' : 'Start'}
        >
          {isRunning ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <button
          onClick={handleReset}
          className="p-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded-full text-slate-600 dark:text-slate-300 transition-colors"
          aria-label="Reset"
        >
          <RotateCcw size={16} />
        </button>
      </div>

      {/* Minutes selector slider */}
      {!isRunning && (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
          <span className="text-[10px] text-slate-400 font-bold">Length</span>
          <input 
            type="range" 
            min="5" 
            max="60" 
            step="5"
            value={customMinutes} 
            onChange={(e) => handleCustomChange(Number(e.target.value))}
            className="w-32 h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{customMinutes}m</span>
        </div>
      )}
    </div>
  );
};

export default TimerWidget;
