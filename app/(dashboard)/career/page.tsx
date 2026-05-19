'use client';

import React, { useEffect, useState } from 'react';
import { Compass, Sparkles, RefreshCw, Star, Info, GraduationCap, MapPin } from 'lucide-react';
import { CareerRoadmap } from '@/components/CareerRoadmap';
import { LoadingState } from '@/components/LoadingState';
import { RoleGuard } from '@/components/RoleGuard';

export default function CareerAdvisorPage() {
  const [surveyMode, setSurveyMode] = useState(true);
  const [loading, setLoading] = useState(true);
  const [careerProfile, setCareerProfile] = useState<any>(null);

  // Form states
  const [interests, setInterests] = useState('Robotics, space exploration, automation');
  const [skills, setSkills] = useState('Basic Python coding, algebra, soldering');
  const [favoriteSubjects, setFavoriteSubjects] = useState('Physics, Calculus, Computer Science');
  const [preferredWorkStyle, setPreferredWorkStyle] = useState('Hybrid');
  const [targetIncome, setTargetIncome] = useState('High');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  async function fetchCareerProfile() {
    setLoading(true);
    try {
      // Look for existing career profile
      const response = await fetch('/api/dashboard/student');
      const data = await response.json();
      if (data.success) {
        // Find first available student career mapping or keep survey open
        const profileRes = await fetch('/api/career/get');
        const profileData = await profileRes.json();
        if (profileData.success && profileData.profile) {
          setCareerProfile(profileData.profile);
          setSurveyMode(false);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCareerProfile();
  }, []);

  const handleSurveySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/ai/career-roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interests,
          skills,
          favoriteSubjects,
          preferredWorkStyle,
          targetIncome
        })
      });

      const data = await response.json();
      if (data.success) {
        setCareerProfile(data.careerProfile);
        setSurveyMode(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (loading) return <LoadingState message="Connecting to career advisor networks..." />;

  return (
    <RoleGuard allowedRoles={['STUDENT']}>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">AI Career Counselor</h1>
            <p className="text-xs text-slate-400">Discover matching jobs, target exams, and 6-month skill pathways based on academic interests.</p>
          </div>

          {!surveyMode && (
            <button
              onClick={() => setSurveyMode(true)}
              className="px-5 py-3 rounded-2xl bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 hover:text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retake Career Survey</span>
            </button>
          )}
        </div>

        {surveyMode ? (
          /* Survey Form */
          <div className="glass-panel p-8 rounded-3xl border border-purple-500/20 max-w-xl mx-auto space-y-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-purple-400" />
              <span>Student Career Survey</span>
            </h3>

            <form onSubmit={handleSurveySubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">What are your primary interests or hobbies?</label>
                <input
                  type="text"
                  required
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  placeholder="e.g. game design, space exploration, reading"
                  className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-purple-500 rounded-xl px-4 py-2.5 text-xs text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">What skills do you currently have (technical/soft skills)?</label>
                <input
                  type="text"
                  required
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="e.g. coding basics, drawing, organizing events"
                  className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-purple-500 rounded-xl px-4 py-2.5 text-xs text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">What are your favorite academic subjects?</label>
                <input
                  type="text"
                  required
                  value={favoriteSubjects}
                  onChange={(e) => setFavoriteSubjects(e.target.value)}
                  placeholder="e.g. physics, algebra, world history"
                  className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-purple-500 rounded-xl px-4 py-2.5 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400">Preferred Work Style</label>
                  <select
                    value={preferredWorkStyle}
                    onChange={(e) => setPreferredWorkStyle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="Remote">Remote Only</option>
                    <option value="Hybrid">Hybrid Workspace</option>
                    <option value="On-site">Office / Lab On-site</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400">Target Income</label>
                  <select
                    value={targetIncome}
                    onChange={(e) => setTargetIncome(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="Entry-level">Average / Entry</option>
                    <option value="Competitive">Competitive</option>
                    <option value="High">High Income</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isAnalyzing}
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800/40 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-purple-500/20"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-purple-200" />
                    <span>Mapping Career Pathways...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Survey</span>
                    <Sparkles className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          /* Roadmap display */
          <div className="space-y-6">
            <div className="p-6 rounded-3xl bg-purple-950/15 border border-purple-500/10 space-y-2">
              <h3 className="font-extrabold text-white text-md tracking-tight flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
                <span>AI Career Counselor Summary</span>
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Based on your preference for <strong className="text-purple-300">{careerProfile.interests}</strong>, strong subjects of <strong className="text-purple-300">{favoriteSubjects}</strong>, and skills in <strong className="text-purple-300">{careerProfile.skills}</strong>, we have formulated the following suggested pathways:
              </p>
            </div>

            <CareerRoadmap
              careers={typeof careerProfile.suggestedCareers === 'string' ? JSON.parse(careerProfile.suggestedCareers) : careerProfile.suggestedCareers}
              roadmap={typeof careerProfile.roadmap === 'string' ? JSON.parse(careerProfile.roadmap) : careerProfile.roadmap}
              skills={careerProfile.skills?.split(',') || ['Python Coding', 'Technical Writing']}
              exams={['JEE Main & Advanced', 'SAT Subject Test in Physics', 'AP Physics Mechanics C']}
              disclaimer="These career recommendations are formulated through pattern analysis. Career choices should involve direct research, school counselors, and university program requirements."
            />
          </div>
        )}
      </div>
    </RoleGuard>
  );
}
