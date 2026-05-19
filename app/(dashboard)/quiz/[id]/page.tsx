'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { QuizCard } from '@/components/QuizCard';
import { LoadingState } from '@/components/LoadingState';
import { RoleGuard } from '@/components/RoleGuard';

export default function PracticeQuizPage() {
  const params = useParams();
  const router = useRouter();
  const quizId = params.id as string;

  const [quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchQuiz() {
      try {
        const response = await fetch(`/api/quiz/${quizId}`);
        const data = await response.json();
        if (data.success) {
          setQuiz(data.quiz);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchQuiz();
  }, [quizId]);

  if (loading) return <LoadingState message="Configuring revision test paper..." />;
  if (!quiz) return <div className="text-white text-center py-12">Quiz not found.</div>;

  return (
    <RoleGuard allowedRoles={['STUDENT']}>
      <div className="space-y-6 max-w-2xl mx-auto">
        {/* Navigation Breadcrumb */}
        <div>
          <button 
            onClick={() => router.push('/curriculum')}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Cancel Test & Exit</span>
          </button>
        </div>

        {/* Quiz execution card */}
        <QuizCard
          quizId={quiz.id}
          title={quiz.title}
          difficulty={quiz.difficulty}
          questions={quiz.questions}
          onComplete={(summary) => {
            console.log('Quiz attempted successfully! Metrics:', summary);
          }}
        />
      </div>
    </RoleGuard>
  );
}
