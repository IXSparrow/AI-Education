'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Award, CheckCircle2, ChevronRight, Clock, Star } from 'lucide-react';
import { ProgressRing } from '@/components/ProgressRing';
import { LoadingState } from '@/components/LoadingState';
import { RoleGuard } from '@/components/RoleGuard';

export default function CurriculumPage() {
  const router = useRouter();
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCurriculum() {
      try {
        const response = await fetch('/api/dashboard/student');
        const data = await response.json();
        if (data.success) {
          // Compile subjects structure from progress and DB
          // For sandbox demo, we fetch available courses
          const subRes = await fetch('/api/dashboard/teacher');
          const subData = await subRes.json();
          if (subData.success) {
            setSubjects(subData.subjects);
            if (subData.subjects.length > 0) {
              setSelectedSubjectId(subData.subjects[0].id);
            }
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchCurriculum();
  }, []);

  if (loading) return <LoadingState message="Mapping curriculum nodes..." />;

  const activeSubject = subjects.find(s => s.id === selectedSubjectId);

  return (
    <RoleGuard allowedRoles={['STUDENT']}>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">Curriculum Hub</h1>
          <p className="text-xs text-slate-400">Select a subject course and browse chapters, reading sheets, and revision tests.</p>
        </div>

        {/* Subjects list tags */}
        <div className="flex flex-wrap gap-3">
          {subjects.map((sub) => (
            <button
              key={sub.id}
              onClick={() => setSelectedSubjectId(sub.id)}
              className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all border ${
                selectedSubjectId === sub.id 
                  ? 'bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-500/20' 
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {sub.name}
            </button>
          ))}
        </div>

        {activeSubject ? (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-purple-400" />
              <span>Chapters in {activeSubject.name}</span>
            </h3>

            <div className="grid grid-cols-1 gap-6">
              {activeSubject.chapters.map((chapter: any) => (
                <div 
                  key={chapter.id}
                  className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4"
                >
                  <div className="flex justify-between items-start pb-3 border-b border-slate-850">
                    <div>
                      <h4 className="font-extrabold text-white text-md tracking-tight">{chapter.title}</h4>
                      <p className="text-[10px] text-slate-400">Syllabus unit study guide</p>
                    </div>
                  </div>

                  {/* Quizzes and Lessons lists */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Lessons card list */}
                    <div className="space-y-3">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Study Sheets</span>
                      {chapter.lessons && chapter.lessons.length > 0 ? (
                        chapter.lessons.map((les: any) => (
                          <div 
                            key={les.id}
                            onClick={() => router.push(`/lessons/${les.id}`)}
                            className="p-4 rounded-2xl bg-slate-950 border border-slate-900 hover:border-purple-500/35 cursor-pointer flex justify-between items-center group transition-all"
                          >
                            <div className="space-y-1">
                              <h5 className="font-bold text-white text-xs group-hover:text-purple-300 transition-colors line-clamp-1">{les.title}</h5>
                              <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                <span>{les.estimatedTime} min read</span>
                              </span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-500 italic py-2">No study sheets drafted for this chapter.</p>
                      )}
                    </div>

                    {/* Quizzes card list */}
                    <div className="space-y-3">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Revision Tests</span>
                      {chapter.quizzes && chapter.quizzes.length > 0 ? (
                        chapter.quizzes.map((quiz: any) => (
                          <div 
                            key={quiz.id}
                            onClick={() => router.push(`/quiz/${quiz.id}`)}
                            className="p-4 rounded-2xl bg-slate-950 border border-slate-900 hover:border-purple-500/35 cursor-pointer flex justify-between items-center group transition-all"
                          >
                            <div className="space-y-1">
                              <h5 className="font-bold text-white text-xs group-hover:text-purple-300 transition-colors line-clamp-1">{quiz.title}</h5>
                              <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                <Award className="w-3 h-3 text-amber-400" />
                                <span>{quiz.difficulty} Practice Quiz</span>
                              </span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-500 italic py-2">No custom quiz papers drafted for this chapter.</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400">No subjects currently active.</p>
        )}
      </div>
    </RoleGuard>
  );
}
