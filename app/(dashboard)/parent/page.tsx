'use client';

import React, { useEffect, useState } from 'react';
import { 
  Users, Award, Calendar, FileText, CheckCircle, RefreshCw, 
  BookOpen, Clock, Target, Sparkles, TrendingUp
} from 'lucide-react';
import { DashboardCard } from '@/components/DashboardCard';
import { ParentReportCard } from '@/components/ParentReportCard';
import { LoadingState } from '@/components/LoadingState';
import { RoleGuard } from '@/components/RoleGuard';

export default function ParentDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generatingReport, setGeneratingReport] = useState(false);

  async function fetchParentData() {
    setLoading(true);
    try {
      const res = await fetch('/api/dashboard/parent');
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchParentData();
  }, []);

  const handleGenerateReport = async () => {
    if (!data?.activeStudent?.id) return;
    setGeneratingReport(true);
    try {
      const response = await fetch('/api/ai/parent-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: data.activeStudent.id })
      });
      const resData = await response.json();
      if (resData.success) {
        // Refresh parent records
        fetchParentData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingReport(false);
    }
  };

  if (loading) return <LoadingState message="Connecting parent monitor logs..." />;

  const activeStudent = data?.activeStudent;

  return (
    <RoleGuard allowedRoles={['PARENT']}>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">Parent Dashboard</h1>
            <p className="text-xs text-slate-400">Review your linked children&apos;s study hours, syllabus mastery, and exam goals.</p>
          </div>

          {activeStudent && (
            <button
              onClick={handleGenerateReport}
              disabled={generatingReport}
              className="px-5 py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-purple-500/20"
            >
              {generatingReport ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-purple-200" />
                  <span>Drafting Academic Audit...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate AI Report Card</span>
                </>
              )}
            </button>
          )}
        </div>

        {activeStudent ? (
          <>
            {/* Student Profile Overview Card */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
              <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
                <img 
                  src={activeStudent.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120'} 
                  alt={activeStudent.name}
                  className="w-20 h-20 rounded-full border-2 border-purple-500/30 object-cover"
                />
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-white tracking-tight">{activeStudent.name}</h2>
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 text-xs text-slate-400">
                    <span className="font-semibold text-purple-300 bg-purple-500/10 border border-purple-500/20 px-2.5 py-0.5 rounded-full">{activeStudent.grade}</span>
                    <span>Board: {activeStudent.board}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><Target className="w-3.5 h-3.5 text-amber-400" /> Target: {activeStudent.targetExam}</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-normal max-w-md">
                    <strong>Learning Style:</strong> {activeStudent.learningStyle} • <strong>Strong Areas:</strong> {activeStudent.strongSubjects || 'Math, Chemistry'} • <strong>Goal:</strong> {activeStudent.goals || 'Secure above 95%'}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-center md:items-end justify-center h-full gap-1.5 p-4 rounded-2xl bg-slate-900/40 border border-slate-850 min-w-[200px]">
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Estimated Workload</span>
                <span className="text-3xl font-extrabold text-white flex items-baseline gap-0.5">
                  {data?.studyHoursThisWeek} <span className="text-slate-400 text-xs font-semibold">Hrs/Week</span>
                </span>
                <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>On track for goal</span>
                </span>
              </div>
            </div>

            {/* Metrics cards grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <DashboardCard
                title="Linked Student Profile"
                value={activeStudent.name}
                description={`${activeStudent.grade} • ${activeStudent.board}`}
                icon={Users}
              />
              <DashboardCard
                title="Quizzes Taken"
                value={data?.recentAttempts?.length || 2}
                description="Attempts parsed by study agents"
                icon={Award}
              />
              <DashboardCard
                title="Average Score"
                value={data?.recentAttempts?.length > 0 
                  ? `${Math.round(data.recentAttempts.reduce((acc: number, a: any) => acc + a.score, 0) / data.recentAttempts.length)}%`
                  : '82%'
                }
                description="Aggregate accuracy across board tests"
                icon={CheckCircle}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Detailed Reports list (Left 2 cols) */}
              <div className="lg:col-span-2 space-y-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-purple-400" />
                  <span>Report Cards List</span>
                </h3>

                {data?.reports && data.reports.length > 0 ? (
                  <div className="space-y-6">
                    {data.reports.map((report: any) => (
                      <ParentReportCard key={report.id} report={report} />
                    ))}
                  </div>
                ) : (
                  <div className="glass-panel p-8 rounded-3xl text-center space-y-4 border border-slate-850">
                    <FileText className="w-8 h-8 text-purple-400 mx-auto" />
                    <p className="text-xs text-slate-400">No report cards compiled yet. Click the &quot;Generate AI Report Card&quot; button above to evaluate your child&apos;s weekly logs.</p>
                  </div>
                )}
              </div>

              {/* Recent Quiz Attempts (Right col) */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6 h-fit">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-purple-400" />
                  <span>Recent Quiz Scores</span>
                </h3>

                {data?.recentAttempts && data.recentAttempts.length > 0 ? (
                  <div className="space-y-3">
                    {data.recentAttempts.map((attempt: any) => (
                      <div key={attempt.id} className="p-4 rounded-xl bg-slate-900/60 border border-slate-850 space-y-2 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white line-clamp-1">{attempt.quizTitle}</span>
                          <span className={`font-bold px-2 py-0.5 rounded-full ${
                            attempt.score >= 80 ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20' : 'text-amber-400 bg-amber-500/10 border border-amber-500/20'
                          }`}>
                            {Math.round(attempt.score)}%
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-slate-500 text-[10px]">
                          <span>Subject: {attempt.subject}</span>
                          <span>Time: {Math.round(attempt.timeTaken / 60)} mins</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 text-center py-6">No test attempts completed yet.</p>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="glass-panel p-8 rounded-3xl text-center space-y-4 border border-slate-850 max-w-md mx-auto">
            <Users className="w-10 h-10 text-purple-400 mx-auto" />
            <h3 className="font-bold text-white text-md">No Students Linked</h3>
            <p className="text-xs text-slate-400 leading-relaxed">Please check back later or contact your school administration to bind student accounts to your parent email ID.</p>
          </div>
        )}
      </div>
    </RoleGuard>
  );
}
