'use client';

import React, { useEffect, useState } from 'react';
import { 
  Users, Award, AlertCircle, FileText, CheckCircle, RefreshCw, 
  Sparkles, BookOpen, Compass, ChevronRight, GraduationCap
} from 'lucide-react';
import { DashboardCard } from '@/components/DashboardCard';
import { LoadingState } from '@/components/LoadingState';
import { RoleGuard } from '@/components/RoleGuard';

export default function TeacherDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Lesson plan generator state
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('Newtonian Mechanics');
  const [requestType, setRequestType] = useState<'lesson plan' | 'question paper'>('lesson plan');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationOutput, setGenerationOutput] = useState<string | null>(null);

  async function fetchTeacherData() {
    setLoading(true);
    try {
      const res = await fetch('/api/dashboard/teacher');
      const json = await res.json();
      if (json.success) {
        setData(json);
        if (json.subjects && json.subjects.length > 0) {
          setSelectedSubject(json.subjects[0].name);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTeacherData();
  }, []);

  const handleGenerateResource = async () => {
    if (!selectedSubject || !selectedTopic) return;
    setIsGenerating(true);
    setGenerationOutput(null);

    try {
      const response = await fetch('/api/ai/teacher-lesson-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: selectedSubject,
          topic: selectedTopic,
          requestType
        })
      });

      const resData = await response.json();
      if (resData.success) {
        const out = resData.result;
        setGenerationOutput(
          requestType === 'lesson plan' 
            ? out.lessonPlan 
            : out.questionPaper
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) return <LoadingState message="Connecting teacher workspace records..." />;

  return (
    <RoleGuard allowedRoles={['TEACHER']}>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">Teacher Dashboard</h1>
            <p className="text-xs text-slate-400">Draft course materials, analyze grade performance, and audit class weak areas.</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <DashboardCard
            title="Classroom Size"
            value={`${data?.classStats.totalStudents || 3} Students`}
            description="Linked profiles under instruction"
            icon={Users}
          />
          <DashboardCard
            title="Classroom Average"
            value={`${data?.classStats.classAverage || 82}%`}
            description="Score average across all quiz papers"
            icon={Award}
          />
          <DashboardCard
            title="Chapters Needing Review"
            value={data?.classStats.weakChaptersCount || 0}
            description="Chapters showing average score < 70%"
            icon={AlertCircle}
          />
        </div>

        {/* Lesson Generator Tool */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form and Preview (Left 2 cols) */}
          <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <span>AI Lesson & Quiz Builder</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Subject</label>
                <select 
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {data?.subjects.map((sub: any) => (
                    <option key={sub.id} value={sub.name}>{sub.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Chapter/Topic</label>
                <input 
                  type="text"
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  placeholder="Newtonian Laws, Torque"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Output Style</label>
                <select 
                  value={requestType}
                  onChange={(e) => setRequestType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="lesson plan">AI Lesson Plan</option>
                  <option value="question paper">Exam Question Paper</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGenerateResource}
              disabled={isGenerating}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-purple-500/20"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-purple-200" />
                  <span>Drafting curriculum...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Resource</span>
                </>
              )}
            </button>

            {generationOutput && (
              <div className="p-6 rounded-2xl bg-slate-950 border border-slate-850 space-y-4">
                <h4 className="font-bold text-sm text-purple-400 uppercase tracking-wider">AI Drafted Output:</h4>
                <div className="text-xs text-slate-300 whitespace-pre-line leading-relaxed prose prose-invert max-w-none">
                  {generationOutput}
                </div>
              </div>
            )}
          </div>

          {/* Weak Chapters class-wide (Right col) */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6 h-fit">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-purple-400" />
              <span>Problem Chapters</span>
            </h3>

            {data?.weakChapters && data.weakChapters.length > 0 ? (
              <div className="space-y-3">
                {data.weakChapters.map((chap: any, idx: number) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-900/60 border border-slate-850 space-y-1.5 text-xs">
                    <span className="font-bold text-white line-clamp-1">{chap.title}</span>
                    <div className="flex justify-between items-center text-slate-400 text-[10px]">
                      <span>Subject: {chap.subject}</span>
                      <span className="text-rose-400 font-bold bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full">
                        {chap.averageWeakness}% Weakness
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-6">All chapters averaging above 75% mastery.</p>
            )}
          </div>
        </div>

        {/* Student Grade Book Table */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-purple-400" />
            <span>Classroom Gradebook</span>
          </h3>

          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase font-bold text-[10px] tracking-wider">
                  <th className="py-4 px-4">Student</th>
                  <th className="py-4 px-4">Grade</th>
                  <th className="py-4 px-4 text-center">Quizzes Completed</th>
                  <th className="py-4 px-4 text-center">Class Average</th>
                  <th className="py-4 px-4">Problem Area</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {data?.studentPerformance.map((stu: any) => (
                  <tr key={stu.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-4 px-4 flex items-center gap-3">
                      <img 
                        src={stu.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=80'} 
                        alt={stu.name}
                        className="w-8 h-8 rounded-full border border-purple-500/20 object-cover"
                      />
                      <div>
                        <span className="font-bold text-white block">{stu.name}</span>
                        <span className="text-[10px] text-slate-500">{stu.email}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-slate-300 font-semibold">{stu.grade}</td>
                    <td className="py-4 px-4 text-center text-slate-300 font-semibold">{stu.quizzesCompleted}</td>
                    <td className="py-4 px-4 text-center">
                      <span className={`font-bold px-2 py-0.5 rounded-full ${
                        stu.averageScore >= 80 ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'
                      }`}>
                        {stu.averageScore}%
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-400 font-medium capitalize">{stu.weakSubject || 'None'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </RoleGuard>
  );
}
