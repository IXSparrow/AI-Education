import React from 'react';
import { Clock, PlayCircle, CheckCircle } from 'lucide-react';

interface LessonCardProps {
  title: string;
  difficulty: string; // 'Easy' | 'Medium' | 'Hard'
  estimatedTime: number; // in minutes
  completed?: boolean;
  onClick: () => void;
}

export function LessonCard({ title, difficulty, estimatedTime, completed = false, onClick }: LessonCardProps) {
  const difficultyColors = {
    Easy: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    Medium: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    Hard: 'bg-rose-500/10 border-rose-500/20 text-rose-400'
  }[difficulty] || 'bg-slate-500/10 border-slate-500/20 text-slate-400';

  return (
    <div 
      onClick={onClick}
      className="glass-card p-5 rounded-2xl flex items-center justify-between cursor-pointer hover:border-purple-500/40"
    >
      <div className="flex items-center gap-4">
        {completed ? (
          <CheckCircle className="w-8 h-8 text-emerald-400 flex-shrink-0" />
        ) : (
          <PlayCircle className="w-8 h-8 text-purple-400 flex-shrink-0" />
        )}
        <div className="space-y-1">
          <h4 className="font-bold text-white text-md line-clamp-1">{title}</h4>
          <div className="flex items-center gap-3">
            <span className={`text-xs px-2.5 py-0.5 rounded-full border ${difficultyColors}`}>
              {difficulty}
            </span>
            <span className="text-xs text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>{estimatedTime} mins</span>
            </span>
          </div>
        </div>
      </div>
      
      <button 
        className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-medium text-xs transition-colors duration-200"
      >
        {completed ? 'Review' : 'Start'}
      </button>
    </div>
  );
}
export default LessonCard;
