import React from 'react';
import { BookOpen, Award, ArrowRight } from 'lucide-react';
import { ProgressRing } from './ProgressRing';

interface SubjectCardProps {
  name: string;
  grade: string;
  chaptersCount: number;
  masteryScore: number;
  onClick: () => void;
}

export function SubjectCard({ name, grade, chaptersCount, masteryScore, onClick }: SubjectCardProps) {
  return (
    <div 
      onClick={onClick}
      className="glass-card p-6 rounded-2xl flex items-center justify-between cursor-pointer hover:border-purple-500/40"
    >
      <div className="space-y-2">
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400">
          {grade}
        </span>
        <h3 className="text-xl font-bold text-white mt-1">{name}</h3>
        <p className="text-sm text-slate-400 flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-purple-400" />
          <span>{chaptersCount} Chapters available</span>
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex flex-col items-end">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>Mastery</span>
          </span>
          <span className="text-lg font-bold text-white">{Math.round(masteryScore)}%</span>
        </div>
        <ProgressRing radius={30} stroke={4} progress={masteryScore} sizeClassName="w-12 h-12" />
        <div className="p-2 rounded-xl bg-slate-800 text-slate-400 group-hover:bg-purple-500 group-hover:text-white transition-colors duration-200">
          <ArrowRight className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}
export default SubjectCard;
