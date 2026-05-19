'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { BookOpen, Sparkles, Send, Clock, PlayCircle, HelpCircle, ArrowRight, ArrowLeft } from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { RoleGuard } from '@/components/RoleGuard';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function LessonReaderPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = params.id as string;

  const [lesson, setLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Doubt assistant state
  const [doubtText, setDoubtText] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hi! Stuffed on any equation or concept in this lesson? Ask me here.' }
  ]);
  const [isAnswering, setIsAnswering] = useState(false);

  useEffect(() => {
    async function fetchLesson() {
      try {
        const response = await fetch(`/api/lessons/${lessonId}`);
        const data = await response.json();
        if (data.success) {
          setLesson(data.lesson);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchLesson();
  }, [lessonId]);

  const handleAskDoubt = async () => {
    if (!doubtText.trim() || isAnswering) return;

    const userMessage: Message = { role: 'user', content: doubtText };
    setMessages(prev => [...prev, userMessage]);
    setDoubtText('');
    setIsAnswering(true);

    try {
      const response = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: lesson.chapter.subject.name,
          grade: lesson.chapter.subject.grade,
          question: `Regarding the lesson "${lesson.title}": ${doubtText}`,
          explanationMode: 'simple'
        })
      });

      const data = await response.json();
      if (data.success) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.explanation }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${data.error || 'Failed to connect.'}` }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection timed out. Please try again.' }]);
    } finally {
      setIsAnswering(false);
    }
  };

  if (loading) return <LoadingState message="Opening lesson study sheet..." />;
  if (!lesson) return <div className="text-white text-center py-12">Lesson not found.</div>;

  const quizId = lesson.chapter.quizzes?.[0]?.id;

  return (
    <RoleGuard allowedRoles={['STUDENT']}>
      <div className="space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex justify-between items-center">
          <button 
            onClick={() => router.push('/curriculum')}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Curriculum</span>
          </button>

          {quizId && (
            <button
              onClick={() => router.push(`/quiz/${quizId}`)}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow"
            >
              <span>Practice Chapter Quiz</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Content Pane Split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Study Sheet Material (Left 2 cols) */}
          <div className="lg:col-span-2 glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
            <div className="space-y-3 pb-4 border-b border-slate-850">
              <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest bg-purple-500/10 px-2.5 py-1 rounded-full border border-purple-500/20 w-fit inline-block">
                {lesson.chapter.subject.name}
              </span>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">{lesson.title}</h1>
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{lesson.estimatedTime} min read</span>
                </span>
                <span>•</span>
                <span>Difficulty: {lesson.difficulty}</span>
              </div>
            </div>

            {/* Content text */}
            <div className="text-xs md:text-sm text-slate-300 leading-relaxed font-sans space-y-4 whitespace-pre-line prose prose-invert max-w-none">
              {lesson.content}
            </div>
          </div>

          {/* Quick AI Help (Right col) */}
          <div className="glass-panel rounded-3xl border border-purple-500/20 overflow-hidden flex flex-col h-[550px] sticky top-8">
            <div className="p-4 bg-slate-900/60 border-b border-purple-500/10 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <h4 className="font-bold text-white text-xs">Cosmo Doubt Resolver</h4>
            </div>

            {/* Messages box */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-950/20">
              {messages.map((m, i) => (
                <div key={i} className={`flex flex-col text-xs space-y-1 ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">{m.role === 'user' ? 'You' : 'Cosmo'}</span>
                  <div className={`p-3 rounded-xl border leading-relaxed ${
                    m.role === 'user' 
                      ? 'bg-purple-600/10 border-purple-500/20 text-white rounded-tr-none' 
                      : 'bg-slate-900/60 border-slate-800 text-slate-200 rounded-tl-none'
                  }`}>
                    {m.content}
                  </div>
                </div>
              ))}
              {isAnswering && (
                <div className="flex gap-2 items-center text-xs text-slate-500 bg-slate-900/40 p-3 rounded-xl border border-slate-850 animate-pulse">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>Thinking...</span>
                </div>
              )}
            </div>

            {/* Input field */}
            <div className="p-3 bg-slate-900/40 border-t border-purple-500/10 flex gap-1.5 items-center">
              <input
                type="text"
                value={doubtText}
                onChange={(e) => setDoubtText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAskDoubt()}
                placeholder="Ask Cosmo about this lesson..."
                className="flex-1 bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-purple-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none placeholder-slate-650"
              />
              <button
                onClick={handleAskDoubt}
                disabled={!doubtText.trim() || isAnswering}
                className="p-2 rounded-lg bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800/40 text-white flex-shrink-0 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </RoleGuard>
  );
}
