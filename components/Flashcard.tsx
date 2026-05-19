'use client';

import React, { useState } from 'react';
import { Eye, HelpCircle } from 'lucide-react';

interface FlashcardProps {
  front: string;
  back: string;
}

export function Flashcard({ front, back }: FlashcardProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div 
      onClick={() => setFlipped(!flipped)}
      className="group perspective-1000 w-full h-48 cursor-pointer"
    >
      <div 
        className={`relative w-full h-full duration-500 transform-style-3d transition-transform ${
          flipped ? 'rotate-y-180' : ''
        }`}
      >
        {/* Front Face */}
        <div className="absolute inset-0 w-full h-full backface-hidden glass-card p-6 rounded-2xl flex flex-col justify-between border border-slate-800">
          <div className="flex justify-between items-center text-slate-500">
            <HelpCircle className="w-5 h-5 text-purple-400" />
            <span className="text-[10px] uppercase font-bold tracking-wider">Concept Card</span>
          </div>
          <div className="flex-1 flex items-center justify-center text-center">
            <h4 className="font-bold text-white text-md tracking-tight leading-relaxed">{front}</h4>
          </div>
          <p className="text-[10px] text-slate-500 text-center flex items-center justify-center gap-1">
            <Eye className="w-3 h-3" />
            <span>Click card to reveal explanation</span>
          </p>
        </div>

        {/* Back Face */}
        <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 glass-card p-6 rounded-2xl flex flex-col justify-between border border-purple-500/20 bg-slate-900/40">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400">Explanation</span>
          </div>
          <div className="flex-1 flex items-center justify-center text-center px-2 overflow-y-auto custom-scrollbar">
            <p className="text-xs text-slate-200 leading-relaxed font-medium">{back}</p>
          </div>
          <p className="text-[10px] text-slate-500 text-center">Click to flip back</p>
        </div>
      </div>
    </div>
  );
}
export default Flashcard;
