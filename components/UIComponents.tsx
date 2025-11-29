import React from 'react';
import { Language } from '../types';

export const GlassCard: React.FC<{ 
  children: React.ReactNode; 
  className?: string; 
  onClick?: () => void 
}> = ({ children, className = '', onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`glass-panel rounded-2xl md:rounded-3xl p-4 md:p-6 transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] cursor-pointer hover:shadow-lg hover:bg-white/90 ${className}`}
    >
      {children}
    </div>
  );
};

export const Badge: React.FC<{ text: string; variant?: 'red' | 'blue' | 'gray' }> = ({ text, variant = 'blue' }) => {
  const colors = {
    // Light mode badge colors: softer backgrounds, darker text
    red: 'bg-red-50 text-red-700 border-red-100',
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
    gray: 'bg-gray-100 text-gray-700 border-gray-200',
  };
  
  return (
    <span className={`px-2 py-1 rounded-md text-xs font-semibold border ${colors[variant]} backdrop-blur-md shadow-sm`}>
      {text}
    </span>
  );
};

export const Spinner: React.FC = () => (
  <div className="flex justify-center items-center py-8">
    {/* Dark spinner for light bg */}
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-800"></div>
  </div>
);

export const SkeletonCard: React.FC = () => (
  <div className="glass-panel rounded-3xl p-4 h-64 animate-pulse bg-white/60">
    <div className="h-40 bg-gray-200 rounded-xl mb-4"></div>
    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
  </div>
);

export const LanguageToggle: React.FC<{ current: Language; onToggle: (lang: Language) => void }> = ({ current, onToggle }) => {
  return (
    <div className="flex bg-white/50 backdrop-blur-lg rounded-full p-1 border border-white/60 shadow-inner">
      <button 
        onClick={() => onToggle('zh')}
        className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-300 ${
          current === 'zh' ? 'bg-white text-black shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:text-gray-800'
        }`}
      >
        中
      </button>
      <button 
        onClick={() => onToggle('en')}
        className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-300 ${
          current === 'en' ? 'bg-white text-black shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:text-gray-800'
        }`}
      >
        EN
      </button>
    </div>
  );
};