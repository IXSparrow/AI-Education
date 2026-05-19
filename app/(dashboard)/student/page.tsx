'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Flame, Award, BookOpen, Clock, Calendar, ArrowRight, Play, CheckSquare, 
  Sparkles, RefreshCw, AlertCircle, Compass, HelpCircle, FileText
} from 'lucide-react';
import { DashboardCard } from '@/components/DashboardCard';
import { ProgressRing } from '@/components/ProgressRing';
import { AnalyticsChart } from '@/components/AnalyticsChart';
import { LoadingState } from '@/components/LoadingState';
import { RoleGuard } from '@/components/RoleGuard';

export default function StudentDashboard() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Study Planner modal state
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [targetSubject, setTargetSubject] = useState('Physics');
  const [chaptersInput, setChaptersInput] = useState('Rotational Motion, Torque');
  const [daysInput, setDaysInput] = useState(7);
  const [hoursPerDay, setHoursPerDay] = useState(2);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);

  async function fetchDashboard() {
    setLoading(true);
    try {
      const res = await fetch('/api/dashboard/student');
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
    fetchDashboard();
  }, []);

  const handleGenerateStudyPlan = async () => {
    setIsGeneratingPlan(true);
    try {
      const response = await fetch('/api/study-plan/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `7-Day Master Study Plan - ${targetSubject}`,
          dailyTasks: [
            { day: "Day 1", task: `Read intro concepts in ${targetSubject} for chapters: ${chaptersInput}` },
            { day: "Day 2", task: `Practice 5 MCQ questions and ask Cosmo tutor 2 doubts` },
            { day: "Day 3", task: `Compile smart revision notes using the lecture PDF compiler` },
            { day: "Day 4", task: `Solve a quiz attempt to check mastery level` },
            { day: "Day 5", task: `Review flashcards on weak chapters` },
            { day: "Day 6", task: `Ask Cosmo to explain an exam-style derivation` },
            { day: "Day 7", task: `Retake mock test to verify overall progress` }
          ]
        })
      });
      const resData = await response.json();
      if (resData.success) {
        setPlannerOpen(false);
        fetchDashboard(); // reload dashboard
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  if (loading) return <LoadingState message="Synchronizing dashboard logs..." />;

  // Formulate data points for Area Chart
  const chartData = data?.progress.map((p: any) => ({
    name: p.subject.name.substring(0, 5),
    mastery: Math.round(p.masteryScore),
    weakness: Math.round(p.weaknessScore)
  })) || [
    { name: 'Phys', mastery: 80, weakness: 20 },
    { name: 'Math', mastery: 85, weakness: 15 },
    { name: 'Chem', mastery: 72, weakness: 28 }
  ];

  return (
    <RoleGuard allowedRoles={['STUDENT']}>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">Student Hub</h1>
            <p className="text-xs text-slate-400">Track stats, practice tests, and start tutoring sessions.</p>
          </div>

          <button
            onClick={() => setPlannerOpen(true)}
            className="px-5 py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-purple-500/20"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate Study Plan</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <DashboardCard
            title="Daily Active Streak"
            value={`${data?.stats.streak || 3} Days`}
            description="Keep studying to raise multiplier"
            icon={Flame}
            trend={{ value: "+1", positive: true }}
          />
          <DashboardCard
            title="Experience Points (XP)"
            value={`${data?.stats.xp || 650} XP`}
            description="Unlock rewards & ranking badges"
            icon={Award}
          />
          <DashboardCard
            title="Revision Cards Made"
            value={data?.stats.completedLessons || 4}
            description="Summaries saved to notes portal"
            icon={FileText}
          />
          <DashboardCard
            title="Study Time Logged"
            value="7.0 Hrs"
            description="Active hours spent on lessons"
            icon={Clock}
          />
        </div>

        {/* Plan & Recommendations */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Daily Study Plan (Left 2 cols) */}
          <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-purple-400" />
              <span>Today&apos;s Study Checklist</span>
            </h3>

            {data?.todayPlan ? (
              <div className="space-y-4">
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{data.todayPlan.title}</p>
                <div className="space-y-3">
                  {data.todayPlan.tasks.map((taskItem: any, idx: number) => (
                    <div 
                      key={idx} 
                      className="flex items-start gap-3 p-4 rounded-xl bg-slate-900/60 border border-slate-850 text-xs text-slate-300"
                    >
                      <CheckSquare className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-white block mb-0.5">{taskItem.day}</span>
                        <span>{taskItem.task}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 space-y-4">
                <AlertCircle className="w-8 h-8 text-purple-400 mx-auto" />
                <p className="text-xs text-slate-400">No active study plans found. Generate a customized 7-day milestone guide now.</p>
                <button
                  onClick={() => setPlannerOpen(true)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold"
                >
                  Generate Plan
                </button>
              </div>
            )}
          </div>

          {/* AI Recommended Tasks (Right col) */}
          <div className="space-y-6">
            <div className="glass-card p-6 rounded-2xl border border-slate-850 space-y-4">
              <h4 className="font-bold text-white text-sm">Recommended Study Cards</h4>
              
              <div className="space-y-3">
                {data?.recommendedLessons.map((les: any) => (
                  <div 
                    key={les.id}
                    onClick={() => router.push(`/lessons/${les.id}`)}
                    className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-purple-500/30 cursor-pointer flex justify-between items-center group transition-all"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] text-purple-400 font-bold uppercase">{les.subjectName}</span>
                      <h5 className="font-bold text-white text-xs line-clamp-1 group-hover:text-purple-300">{les.title}</h5>
                      <span className="text-[10px] text-slate-500">{les.estimatedTime} min read</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 group-hover:bg-purple-600 group-hover:text-white transition-all">
                      <Play className="w-3 h-3 fill-current" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-slate-850 space-y-4">
              <h4 className="font-bold text-white text-sm">Available Practice Tests</h4>
              <div className="space-y-3">
                {data?.upcomingQuizzes.map((quiz: any) => (
                  <div 
                    key={quiz.id}
                    onClick={() => router.push(`/quiz/${quiz.id}`)}
                    className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-purple-500/30 cursor-pointer flex justify-between items-center group transition-all"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] text-purple-400 font-bold uppercase">{quiz.subject}</span>
                      <h5 className="font-bold text-white text-xs line-clamp-1 group-hover:text-purple-300">{quiz.title}</h5>
                      <span className="text-[10px] text-slate-500">{quiz.difficulty} Difficulty</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Analytics & Subjects */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Performance Area Chart */}
          <div className="lg:col-span-2">
            <AnalyticsChart 
              data={chartData} 
              type="area" 
              title="Subject Mastery vs. Weakness Level" 
            />
          </div>

          {/* Subjects Progress Ring Panel */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
            <h3 className="text-lg font-bold text-white">Subject Mastery</h3>
            <div className="space-y-4">
              {data?.progress.map((prog: any) => (
                <div 
                  key={prog.id}
                  onClick={() => router.push('/curriculum')}
                  className="flex items-center justify-between p-4 rounded-xl bg-slate-900/60 border border-slate-850 hover:border-purple-500/30 cursor-pointer transition-colors"
                >
                  <div>
                    <h4 className="font-bold text-white text-sm">{prog.subject.name}</h4>
                    <p className="text-[10px] text-slate-400">{prog.chapter.title}</p>
                  </div>
                  <ProgressRing radius={24} stroke={3} progress={prog.masteryScore} sizeClassName="w-10 h-10" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Study Planner Dialog / Modal */}
        {plannerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/70 backdrop-blur-sm">
            <div className="glass-panel max-w-md w-full p-8 rounded-3xl border border-purple-500/20 space-y-6 shadow-2xl relative">
              <div className="flex justify-between items-center pb-4 border-b border-slate-850">
                <h3 className="font-bold text-white text-lg flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-400" />
                  <span>AI Study Planner</span>
                </h3>
                <button 
                  onClick={() => setPlannerOpen(false)}
                  className="text-slate-400 hover:text-white font-bold text-xs"
                >
                  Close
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400">Target Subject</label>
                  <select 
                    value={targetSubject}
                    onChange={(e) => setTargetSubject(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="Physics">Physics</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Chemistry">Chemistry</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400">Target Syllabus Chapters</label>
                  <input
                    type="text"
                    value={chaptersInput}
                    onChange={(e) => setChaptersInput(e.target.value)}
                    placeholder="Torque, Angular Momentum"
                    className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl px-4 py-2 text-xs text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400">Plan Duration (Days)</label>
                    <input
                      type="number"
                      value={daysInput}
                      onChange={(e) => setDaysInput(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400">Study Hrs / Day</label>
                    <input
                      type="number"
                      value={hoursPerDay}
                      onChange={(e) => setHoursPerDay(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={handleGenerateStudyPlan}
                disabled={isGeneratingPlan}
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800/40 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
              >
                {isGeneratingPlan ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-purple-200" />
                    <span>Compiling Study Milestones...</span>
                  </>
                ) : (
                  <>
                    <span>Generate Custom Plan</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </RoleGuard>
  );
}
