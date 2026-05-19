import React from 'react';
import { FileText, Eye, CheckSquare, Target } from 'lucide-react';

interface Report {
  id: string;
  summary: string;
  weakAreas: string;
  improvements: string;
  generatedAt: string | Date;
}

interface ParentReportCardProps {
  report: Report;
}

export function ParentReportCard({ report }: ParentReportCardProps) {
  const dateFormatted = new Date(report.generatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
      {/* Date / Title */}
      <div className="flex justify-between items-center pb-4 border-b border-purple-500/10">
        <div className="flex items-center gap-2 text-purple-400">
          <FileText className="w-5 h-5" />
          <h4 className="font-bold text-white text-md">AI Progress Report Card</h4>
        </div>
        <span className="text-xs text-slate-400 font-medium">Generated: {dateFormatted}</span>
      </div>

      {/* Summary Section */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
          <Eye className="w-4 h-4 text-purple-400" />
          <span>Executive Summary</span>
        </span>
        <p className="text-xs text-slate-200 leading-relaxed bg-slate-900/40 p-4 rounded-xl border border-slate-850">
          {report.summary}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Weak Areas */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
            <Target className="w-4 h-4 text-rose-400" />
            <span>Problem Areas Checked</span>
          </span>
          <div className="p-4 rounded-xl border border-rose-500/10 bg-rose-500/5 text-xs text-rose-300 leading-relaxed">
            {report.weakAreas}
          </div>
        </div>

        {/* Action Plan */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
            <CheckSquare className="w-4 h-4 text-emerald-400" />
            <span>Improvement Roadmap</span>
          </span>
          <div className="p-4 rounded-xl border border-emerald-500/10 bg-emerald-500/5 text-xs text-emerald-300 leading-relaxed">
            {report.improvements}
          </div>
        </div>
      </div>
    </div>
  );
}
export default ParentReportCard;
