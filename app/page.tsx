'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles, BookOpen, Compass, FileText, CheckCircle, ChevronDown, User, Star, School, LayoutDashboard } from 'lucide-react';

export default function LandingPage() {
  const [user, setUser] = useState<any>(null);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  useEffect(() => {
    async function fetchMe() {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
        }
      } catch (e) {}
    }
    fetchMe();
  }, []);

  const features = [
    {
      title: "1-on-1 AI Tutor Agent",
      desc: "Cosmo adapts to your learning style, explaining concepts step-by-step with real-world analogies. It never gives away answers directly.",
      icon: Sparkles,
      color: "text-purple-400"
    },
    {
      title: "Instant Smart Notes Compiler",
      desc: "Paste lecture transcripts, PDFs, or YouTube URLs. Generate comprehensive revision notes, flashcards, and summary bullets instantly.",
      icon: FileText,
      color: "text-blue-400"
    },
    {
      title: "Self-Adapting MCQ Quizzes",
      desc: "Test your mastery on any chapter. Get detailed breakdowns on weak areas with instant remedial learning suggestions.",
      icon: BookOpen,
      color: "text-emerald-400"
    },
    {
      title: "AI Career Guidance System",
      desc: "Analyze skills and favorite subjects to formulate a 6-month roadmap, including college examinations and future job pathways.",
      icon: Compass,
      color: "text-amber-400"
    }
  ];

  const plans = [
    {
      name: "Free",
      price: "$0",
      desc: "Explore personalized learning basics.",
      features: ["5 AI tutor credits/day", "Basic study notes compiler", "Standard quiz generation", "Web access only"]
    },
    {
      name: "Student Pro",
      price: "$19",
      desc: "Perfect for secondary school learners.",
      features: ["Unlimited AI tutor access", "Smart notes & flashcards compiler", "10 adaptive quizzes/chapter", "Standard progress tracking", "Priority agent responses"]
    },
    {
      name: "Exam Pro",
      price: "$29",
      desc: "Targeted support for board exams.",
      features: ["Everything in Student Pro", "Custom test paper generator", "Detailed weak-topic analytics", "1-on-1 AI exam simulations", "SAT / AP exam prep questions"]
    },
    {
      name: "School Plan",
      price: "$199",
      desc: "Tailored for schools and classrooms.",
      features: ["Up to 100 students linked", "Teacher dashboard analytics", "Lesson plan AI assistant", "Admin metrics dashboard", "Dedicated support manager"]
    }
  ];

  const faqs = [
    {
      q: "How does the AI Tutor differ from standard search engines?",
      a: "Cosmo doesn't just display search matches or write final answers. It uses interactive checks, custom analogies, and customizes explanations to your learning styles to guarantee comprehension."
    },
    {
      q: "Can parents monitor student performance?",
      a: "Yes. The Parent Dashboard outlines study time logs, weak chapters, quiz outcomes, and delivers weekly reports summarizing improvement pathways."
    },
    {
      q: "Is there support for board or national exams?",
      a: "Absolutely. Our database holds syllabus chapters for major boards. The AI adapts difficulty to JEE, AP, SAT, or CBSE guidelines."
    }
  ];

  const dashboardPath = user
    ? {
        STUDENT: '/student',
        PARENT: '/parent',
        TEACHER: '/teacher',
        SCHOOL_ADMIN: '/school-admin',
        SUPER_ADMIN: '/super-admin'
      }[user.role as string] || '/student'
    : '/login';

  return (
    <div className="bg-[#05060e] text-white min-h-screen font-sans selection:bg-purple-600/30 selection:text-white">
      {/* Background Glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Navigation */}
      <header className="sticky top-0 z-50 glass-panel border-b border-white/5 py-4 px-6 md:px-12 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center text-white font-extrabold text-lg">
            U
          </div>
          <span className="font-extrabold text-white text-md tracking-wider uppercase bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            AI Education Universe
          </span>
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="#features" className="text-slate-400 hover:text-white text-sm font-semibold transition-colors">Features</Link>
          <Link href="#pricing" className="text-slate-400 hover:text-white text-sm font-semibold transition-colors">Pricing</Link>
          
          {user ? (
            <Link 
              href={dashboardPath}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-purple-500/20"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Go to Dashboard</span>
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-slate-200 hover:text-white text-sm font-semibold px-4 py-2 border border-white/10 rounded-xl hover:bg-white/5 transition-colors">Login</Link>
              <Link 
                href="/signup" 
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-purple-500/20"
              >
                <span>Get Started</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <section className="py-20 md:py-32 px-6 text-center space-y-8 max-w-4xl mx-auto">
        <span className="px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-400 text-xs font-bold uppercase tracking-widest inline-flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Generation Personalized Learning</span>
        </span>
        <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight text-white leading-none">
          A Personal <span className="gradient-text">AI Teacher</span> for Every Student
        </h1>
        <p className="text-md md:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Step-by-step doubt resolution, smart flashcard compilation, adaptive mock tests, and parent feedback loops—all powered by hyper-personalized AI.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link 
            href={user ? dashboardPath : '/signup'}
            className="px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold text-sm shadow-xl shadow-purple-500/25 transition-all flex items-center gap-2"
          >
            <span>Start Learning Free</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link 
            href="#pricing"
            className="px-8 py-4 bg-slate-900 border border-white/10 hover:bg-slate-800 text-slate-300 hover:text-white rounded-2xl font-bold text-sm transition-all"
          >
            Book a Demo
          </Link>
        </div>
      </section>

      {/* AI Preview Section */}
      <section className="py-12 max-w-5xl mx-auto px-6">
        <div className="glass-panel p-4 rounded-3xl border border-white/10 shadow-2xl relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent" />
          <div className="bg-slate-950 rounded-2xl p-6 border border-slate-900 flex flex-col md:flex-row gap-6">
            {/* AI message block */}
            <div className="flex-1 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
                <div className="w-3.5 h-3.5 rounded-full bg-red-500/60" />
                <div className="w-3.5 h-3.5 rounded-full bg-yellow-500/60" />
                <div className="w-3.5 h-3.5 rounded-full bg-green-500/60" />
                <span className="text-xs text-slate-500 ml-2">Cosmo Tutor Console</span>
              </div>
              <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/10 space-y-3">
                <p className="text-xs text-purple-400 font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>COSMO (AI Tutor):</span>
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Let&apos;s study **Torque**. Imagine trying to open a heavy gate. If you push close to the hinges, it requires massive force. If you push at the outer edge, it opens easily. This is because **torque** increases with distance!
                </p>
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-[10px] text-slate-400">
                  <strong>Try it yourself:</strong> If you apply a force of 50 N perpendicularly to a 0.5 meter wrench, what torque is produced?
                </div>
              </div>
            </div>
            {/* Student console */}
            <div className="md:w-72 bg-slate-900/40 p-4 rounded-xl border border-slate-800/80 flex flex-col justify-between">
              <div className="space-y-3">
                <h5 className="font-bold text-xs text-white">Student Dashboard Preview</h5>
                <div className="bg-slate-900 p-2.5 rounded-lg text-[10px] space-y-1">
                  <p className="text-slate-400">Daily Goal:</p>
                  <p className="font-bold text-slate-200">Solve 5 Physics doubts</p>
                  <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden mt-1">
                    <div className="bg-purple-500 h-full w-[80%]" />
                  </div>
                </div>
                <div className="bg-slate-900 p-2.5 rounded-lg text-[10px] space-y-1">
                  <p className="text-slate-400">Weekly Mastery:</p>
                  <p className="font-bold text-emerald-400">82% (Excellent)</p>
                </div>
              </div>
              <Link 
                href={user ? dashboardPath : '/signup'}
                className="w-full py-2 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 hover:text-white rounded-lg text-center font-bold text-[10px] border border-purple-500/20 block transition-all"
              >
                Access Student Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 px-6 max-w-6xl mx-auto space-y-16">
        <div className="text-center space-y-3">
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">Features Crafted for Student Excellence</h2>
          <p className="text-slate-400 text-sm max-w-lg mx-auto">Complete AI suite covering study aids, self-tests, notes compilation, and career roadmaps.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="glass-card p-8 rounded-3xl border border-white/5 hover:border-purple-500/30 relative flex gap-6 items-start">
                <div className={`p-4 rounded-2xl bg-slate-950 border border-slate-900 ${feat.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-white tracking-tight">{feat.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* School Solution Section */}
      <section className="py-24 px-6 max-w-5xl mx-auto text-center bg-purple-950/10 border-y border-purple-500/10 space-y-8 rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -mr-16 pointer-events-none" />
        <div className="p-3 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-2xl inline-flex items-center gap-1 mx-auto">
          <School className="w-5 h-5" />
          <span className="text-xs font-bold px-1.5">For Institutions</span>
        </div>
        <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">Onboard Your Entire School</h2>
        <p className="text-slate-400 text-sm max-w-xl mx-auto leading-relaxed">
          Provide every student with a custom AI teacher, while giving subject teachers class dashboards, auto-lesson generators, and quiz designers to reduce preparation workload by 80%.
        </p>
        <Link 
          href="#pricing"
          className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold text-xs shadow-lg inline-flex items-center gap-1.5 transition-all"
        >
          <span>Explore School Subscriptions</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* Pricing Grid */}
      <section id="pricing" className="py-24 px-6 max-w-6xl mx-auto space-y-16">
        <div className="text-center space-y-3">
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">Transparent, Value-Focused Pricing</h2>
          <p className="text-slate-400 text-sm max-w-lg mx-auto">Select a subscription level that fits your test goals, classroom sizes, or organization needs.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {plans.map((p, idx) => (
            <div 
              key={idx} 
              className={`glass-card p-6 rounded-2xl flex flex-col justify-between border ${
                p.name === 'Student Pro' ? 'border-purple-500/40 shadow-purple-500/10 shadow-lg' : 'border-white/5'
              }`}
            >
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <h4 className="text-md font-bold text-white">{p.name}</h4>
                  {p.name === 'Student Pro' && (
                    <span className="text-[9px] font-bold bg-purple-600 text-white px-2 py-0.5 rounded-full uppercase tracking-wider">Popular</span>
                  )}
                </div>
                <p className="text-[10px] text-slate-400 leading-normal">{p.desc}</p>
                <div className="flex items-baseline gap-0.5">
                  <span className="text-2xl font-extrabold text-white">{p.price}</span>
                  <span className="text-xs text-slate-500">/mo</span>
                </div>
                <ul className="space-y-2.5 pt-4 border-t border-slate-800 text-[10px] text-slate-300 leading-normal">
                  {p.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-purple-400 mt-0.5 flex-shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link 
                href={user ? dashboardPath : '/signup'}
                className="w-full mt-6 py-2.5 rounded-xl font-bold text-xs text-center block transition-all bg-purple-600 hover:bg-purple-700 text-white shadow shadow-purple-500/10"
              >
                Choose {p.name}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6 max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-2">
          <h3 className="text-2xl md:text-3xl font-bold">Endorsed by Students and Educators</h3>
          <p className="text-slate-500 text-xs">Real reviews from early students and educators using Cosmos tutor.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
            <div className="flex items-center gap-1 text-amber-400">
              <Star className="w-4 h-4 fill-current" />
              <Star className="w-4 h-4 fill-current" />
              <Star className="w-4 h-4 fill-current" />
              <Star className="w-4 h-4 fill-current" />
              <Star className="w-4 h-4 fill-current" />
            </div>
            <p className="text-xs text-slate-300 leading-relaxed italic">
              &quot;Rotational physics used to terrify me. Cosmo broke down torque and angular momentum using seesaws and figures skaters, checking my knowledge every step. My score went from 60% to 92%!&quot;
            </p>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-xs">AJ</div>
              <span className="text-xs font-bold text-white">Alex J., Grade 12 student</span>
            </div>
          </div>
          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
            <div className="flex items-center gap-1 text-amber-400">
              <Star className="w-4 h-4 fill-current" />
              <Star className="w-4 h-4 fill-current" />
              <Star className="w-4 h-4 fill-current" />
              <Star className="w-4 h-4 fill-current" />
              <Star className="w-4 h-4 fill-current" />
            </div>
            <p className="text-xs text-slate-300 leading-relaxed italic">
              &quot;The ability to paste lecture records and compile smart review cards saves hours. I can prepare test quizzes on any chapter for my class in seconds. Truly futuristic.&quot;
            </p>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs">SC</div>
              <span className="text-xs font-bold text-white">Dr. Sarah Carter, Science Teacher</span>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 px-6 max-w-3xl mx-auto space-y-12">
        <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight text-center">Frequently Answered Questions</h2>
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="glass-card rounded-2xl border border-white/5 overflow-hidden">
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full text-left p-6 font-bold text-xs md:text-sm text-white flex justify-between items-center"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-4 h-4 text-purple-400 transition-transform ${activeFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {activeFaq === idx && (
                <div className="p-6 pt-0 text-xs text-slate-400 leading-relaxed border-t border-slate-900 bg-slate-900/20">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5 px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center text-white font-bold text-sm">U</div>
          <span className="font-bold text-xs text-white uppercase tracking-wider">AI Education Universe</span>
        </div>
        <p className="text-[10px] text-slate-500">© 2026 AI Education Universe. All rights reserved. Built with Next.js, Prisma, and Gemini AI.</p>
      </footer>
    </div>
  );
}
