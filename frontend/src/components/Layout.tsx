import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import TimerWidget from './TimerWidget';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark text-slate-800 dark:text-slate-100 flex transition-colors duration-200">
      
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Container */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        
        {/* Header */}
        <Header />

        {/* Content Section */}
        <main className="flex-grow pt-20 pb-10 px-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Floating Pomodoro Timer */}
      <TimerWidget />
    </div>
  );
};

export default Layout;
