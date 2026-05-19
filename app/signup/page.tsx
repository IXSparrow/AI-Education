'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GraduationCap, ArrowRight, ArrowLeft, AlertCircle, RefreshCw, Sparkles, BookOpen } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: Credentials, 2: Role selection, 3: Onboarding inputs
  
  // Credentials
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Role
  const [role, setRole] = useState<'STUDENT' | 'PARENT' | 'TEACHER'>('STUDENT');
  
  // Onboarding details
  const [grade, setGrade] = useState('Grade 12');
  const [board, setBoard] = useState('CBSE');
  const [targetExam, setTargetExam] = useState('IIT-JEE / SAT');
  const [learningStyle, setLearningStyle] = useState('Visual');
  const [weakSubjects, setWeakSubjects] = useState('');
  const [strongSubjects, setStrongSubjects] = useState('');
  const [goals, setGoals] = useState('');
  const [subjectsTaught, setSubjectsTaught] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleNextStep = () => {
    setError(null);
    if (step === 1) {
      if (!name || !email || !password) {
        setError('Please fill in all credential fields.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handlePrevStep = () => {
    setError(null);
    setStep(s => s - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const onboardingData = role === 'STUDENT' ? {
      grade,
      board,
      targetExam,
      learningStyle,
      weakSubjects,
      strongSubjects,
      goals
    } : role === 'TEACHER' ? {
      subjects: subjectsTaught
    } : {};

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          onboardingData
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        const pathMap = {
          STUDENT: '/student',
          PARENT: '/parent',
          TEACHER: '/teacher'
        }[role] || '/student';

        router.push(pathMap);
        router.refresh();
      } else {
        setError(data.error || 'Signup failed. Please try again.');
      }
    } catch (err) {
      setError('A connection error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#05060e] text-white min-h-screen flex items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl -z-10" />

      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center text-white font-extrabold text-lg">
              U
            </div>
            <span className="font-extrabold text-white text-md tracking-wider uppercase bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              AI Education Universe
            </span>
          </Link>
          <h2 className="text-2xl font-bold tracking-tight text-white mt-4">Create Your Account</h2>
          <p className="text-xs text-slate-400">Step {step} of 3: {['Credentials', 'Select Profile Role', 'Academic Preferences'][step - 1]}</p>
        </div>

        {/* Card */}
        <div className="glass-panel p-8 rounded-3xl border border-white/10 shadow-2xl space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/25 text-rose-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: CREDENTIALS */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Johnson"
                  className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-purple-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500 placeholder-slate-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@school.com"
                  className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-purple-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500 placeholder-slate-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-purple-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500 placeholder-slate-600"
                />
              </div>

              <button
                type="button"
                onClick={handleNextStep}
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-1.5"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* STEP 2: ROLE SELECTION */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-3">
                <div 
                  onClick={() => setRole('STUDENT')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 ${
                    role === 'STUDENT' 
                      ? 'border-purple-500 bg-purple-500/10' 
                      : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                  }`}
                >
                  <h4 className="font-bold text-white text-sm">I am a Student</h4>
                  <p className="text-[10px] text-slate-400 mt-1">Get 1-on-1 AI doubt resolution, track study plans, and generate summary notes.</p>
                </div>

                <div 
                  onClick={() => setRole('PARENT')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 ${
                    role === 'PARENT' 
                      ? 'border-purple-500 bg-purple-500/10' 
                      : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                  }`}
                >
                  <h4 className="font-bold text-white text-sm">I am a Parent</h4>
                  <p className="text-[10px] text-slate-400 mt-1">Link student accounts, monitor progress metrics, and compile weekly progress cards.</p>
                </div>

                <div 
                  onClick={() => setRole('TEACHER')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 ${
                    role === 'TEACHER' 
                      ? 'border-purple-500 bg-purple-500/10' 
                      : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                  }`}
                >
                  <h4 className="font-bold text-white text-sm">I am a Teacher / Educator</h4>
                  <p className="text-[10px] text-slate-400 mt-1">Track classroom performance, generate lesson sheets, and draft student test papers.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-1.5"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: ROLE ONBOARDING */}
          {step === 3 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {role === 'STUDENT' ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Grade Level</label>
                      <select 
                        value={grade} 
                        onChange={(e) => setGrade(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <option value="Grade 11">Grade 11</option>
                        <option value="Grade 12">Grade 12</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Curriculum Board</label>
                      <select 
                        value={board} 
                        onChange={(e) => setBoard(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <option value="CBSE">CBSE</option>
                        <option value="ICSE">ICSE</option>
                        <option value="IB">IB</option>
                        <option value="SAT / College Board">SAT / State Board</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400">Target Examinations</label>
                    <input
                      type="text"
                      value={targetExam}
                      onChange={(e) => setTargetExam(e.target.value)}
                      placeholder="SAT, IIT-JEE, AP Exams"
                      className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Strong Subjects</label>
                      <input
                        type="text"
                        value={strongSubjects}
                        onChange={(e) => setStrongSubjects(e.target.value)}
                        placeholder="Math, Chem"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Weak Subjects</label>
                      <input
                        type="text"
                        value={weakSubjects}
                        onChange={(e) => setWeakSubjects(e.target.value)}
                        placeholder="Physics"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400">Primary Goal</label>
                    <input
                      type="text"
                      value={goals}
                      onChange={(e) => setGoals(e.target.value)}
                      placeholder="Score above 95% and join top college"
                      className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                    />
                  </div>
                </>
              ) : role === 'TEACHER' ? (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400">Subjects You Teach</label>
                    <input
                      type="text"
                      required
                      value={subjectsTaught}
                      onChange={(e) => setSubjectsTaught(e.target.value)}
                      placeholder="Physics, Mathematics"
                      className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    This sets up which curricula you can generate lesson plans and quiz papers for.
                  </p>
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-slate-400 leading-normal">
                  No additional onboarding steps are required for Parent profiles. 
                  Click submit to link student profiles in your dashboard later!
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800/40 text-white rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-1.5"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-purple-200" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <span>Complete</span>
                      <Sparkles className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="text-center text-xs text-slate-400">
          Already have an account? <Link href="/login" className="text-purple-400 hover:text-purple-300 font-bold">Sign in here</Link>
        </div>
      </div>
    </div>
  );
}
