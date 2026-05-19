'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GraduationCap, ArrowRight, AlertCircle, RefreshCw } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        // Redirect based on user role
        const pathMap = {
          STUDENT: '/student',
          PARENT: '/parent',
          TEACHER: '/teacher',
          SCHOOL_ADMIN: '/school-admin',
          SUPER_ADMIN: '/super-admin'
        }[data.user.role as string] || '/student';

        router.push(pathMap);
        router.refresh();
      } else {
        setError(data.error || 'Invalid credentials. Please try again.');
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
          <h2 className="text-2xl font-bold tracking-tight text-white mt-4">Welcome Back</h2>
          <p className="text-xs text-slate-400">Sign in to your personalized AI learning workspace</p>
        </div>

        {/* Card */}
        <div className="glass-panel p-8 rounded-3xl border border-white/10 shadow-2xl space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/25 text-rose-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400" htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@school.com"
                className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-purple-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500 placeholder-slate-600"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-400" htmlFor="password">Password</label>
              </div>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-purple-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500 placeholder-slate-600"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800/40 text-white rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-purple-200" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Access Credentials */}
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-850 space-y-2 text-[10px]">
            <p className="font-bold text-slate-400">Quick Sandbox Demo Logins (Password: <code className="text-purple-300">password123</code>):</p>
            <div className="grid grid-cols-2 gap-2 text-slate-500">
              <span className="cursor-pointer hover:text-slate-300" onClick={() => { setEmail('student@aiedu.com'); setPassword('password123'); }}>Student: <code className="text-purple-400">student@aiedu.com</code></span>
              <span className="cursor-pointer hover:text-slate-300" onClick={() => { setEmail('parent@aiedu.com'); setPassword('password123'); }}>Parent: <code className="text-purple-400">parent@aiedu.com</code></span>
              <span className="cursor-pointer hover:text-slate-300" onClick={() => { setEmail('teacher@aiedu.com'); setPassword('password123'); }}>Teacher: <code className="text-purple-400">teacher@aiedu.com</code></span>
              <span className="cursor-pointer hover:text-slate-300" onClick={() => { setEmail('admin@aiedu.com'); setPassword('password123'); }}>Super Admin: <code className="text-purple-400">admin@aiedu.com</code></span>
            </div>
          </div>
        </div>

        <div className="text-center text-xs text-slate-400">
          Don&apos;t have an account? <Link href="/signup" className="text-purple-400 hover:text-purple-300 font-bold">Sign up here</Link>
        </div>
      </div>
    </div>
  );
}
