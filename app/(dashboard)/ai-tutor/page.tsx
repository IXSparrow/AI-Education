'use client';

import React, { useEffect, useState } from 'react';
import { AIChatBox } from '@/components/AIChatBox';
import { LoadingState } from '@/components/LoadingState';
import { RoleGuard } from '@/components/RoleGuard';

export default function AITutorPage() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSubjects() {
      try {
        const response = await fetch('/api/dashboard/teacher');
        const data = await response.json();
        if (data.success) {
          setSubjects(data.subjects);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchSubjects();
  }, []);

  if (loading) return <LoadingState message="Connecting to Cosmo Tutor network..." />;

  return (
    <RoleGuard allowedRoles={['STUDENT']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">Cosmo AI Tutor</h1>
          <p className="text-xs text-slate-400">Discuss doubts, get analogies, and learn step-by-step.</p>
        </div>

        <AIChatBox subjects={subjects} />
      </div>
    </RoleGuard>
  );
}
