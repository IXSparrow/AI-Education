import React from 'react';
import { Compass, GraduationCap, Calendar, ShieldAlert } from 'lucide-react';

interface Career {
  title: string;
  match: string;
  desc: string;
}

interface Milestone {
  phase: string;
  detail: string;
}

interface CareerRoadmapProps {
  careers: Career[];
  roadmap: Milestone[];
  skills: string[];
  exams: string[];
  disclaimer: string;
}

export function CareerRoadmap({ careers, roadmap, skills, exams, disclaimer }: CareerRoadmapProps) {
  return (
    <div className="space-y-8">
      {/* Careers Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {careers.map((career, idx) => (
          <div key={idx} className="glass-card p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between border border-slate-800">
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <div className="p-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl">
                  <Compass className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                  {career.match} Match
                </span>
              </div>
              <h4 className="text-lg font-bold text-white tracking-tight">{career.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{career.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Roadmap timeline & details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Timeline (left 2 cols) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-purple-400" />
            <span>Suggested Action Roadmap</span>
          </h3>

          <div className="relative border-l border-slate-850 ml-4 space-y-8 py-2">
            {roadmap.map((step, idx) => (
              <div key={idx} className="relative pl-6">
                {/* Bullet */}
                <div className="absolute -left-2.5 top-1.5 w-5 h-5 rounded-full bg-slate-900 border border-purple-500 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">{step.phase}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{step.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills & Path (right col) */}
        <div className="space-y-6">
          {/* Skills list */}
          <div className="glass-card p-6 rounded-2xl border border-slate-850 space-y-4">
            <h4 className="font-bold text-white text-sm">Recommended Skills to Build</h4>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, idx) => (
                <span 
                  key={idx} 
                  className="text-xs font-medium text-purple-300 bg-purple-500/10 border border-purple-500/20 px-3 py-1.5 rounded-xl"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Exams list */}
          <div className="glass-card p-6 rounded-2xl border border-slate-850 space-y-4">
            <h4 className="font-bold text-white text-sm flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-purple-400" />
              <span>Target Examinations</span>
            </h4>
            <ul className="space-y-2 text-xs text-slate-400 leading-relaxed">
              {exams.map((exam, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                  <span>{exam}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 text-[10px] text-amber-400/80 flex gap-2.5 items-start">
        <ShieldAlert className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">{disclaimer}</p>
      </div>
    </div>
  );
}
export default CareerRoadmap;
