'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  GraduationCap, Sparkles, BookOpen, Compass, FileText, DollarSign, 
  BarChart, Users, Settings, LogOut, LayoutDashboard, ShieldAlert,
  ChevronLeft, ChevronRight, School, Database
} from 'lucide-react';

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    async function fetchMe() {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
        }
      } catch (e) {
        console.error('Error fetching session:', e);
      }
    }
    fetchMe();
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      router.push('/login');
    } catch (e) {
      console.error(e);
    }
  };

  if (!user) return null;

  // Define navigation items per role
  const navItems = {
    STUDENT: [
      { name: 'Dashboard', path: '/student', icon: LayoutDashboard },
      { name: 'AI Tutor', path: '/ai-tutor', icon: Sparkles },
      { name: 'Curriculum', path: '/curriculum', icon: BookOpen },
      { name: 'Notes Maker', path: '/notes', icon: FileText },
      { name: 'Career Advisor', path: '/career', icon: Compass },
      { name: 'Pricing Plans', path: '/pricing', icon: DollarSign },
    ],
    PARENT: [
      { name: 'Dashboard', path: '/parent', icon: LayoutDashboard },
    ],
    TEACHER: [
      { name: 'Dashboard', path: '/teacher', icon: LayoutDashboard },
    ],
    SCHOOL_ADMIN: [
      { name: 'Dashboard', path: '/school-admin', icon: LayoutDashboard },
    ],
    SUPER_ADMIN: [
      { name: 'Dashboard', path: '/super-admin', icon: LayoutDashboard },
    ],
  }[user.role as 'STUDENT' | 'PARENT' | 'TEACHER' | 'SCHOOL_ADMIN' | 'SUPER_ADMIN'] || [];

  const roleLabel = {
    STUDENT: 'Student',
    PARENT: 'Parent',
    TEACHER: 'Teacher',
    SCHOOL_ADMIN: 'School Admin',
    SUPER_ADMIN: 'Super Admin'
  }[user.role as 'STUDENT' | 'PARENT' | 'TEACHER' | 'SCHOOL_ADMIN' | 'SUPER_ADMIN'] || 'User';

  return (
    <aside 
      className={`glass-panel h-screen border-r border-purple-500/10 flex flex-col justify-between sticky top-0 z-40 transition-all duration-300 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="space-y-6">
        {/* Logo and Collapse Toggle */}
        <div className="p-5 flex items-center justify-between border-b border-purple-500/10">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center text-white font-extrabold text-lg flex-shrink-0 shadow-lg shadow-purple-500/20">
              U
            </div>
            {!collapsed && (
              <span className="font-extrabold text-white text-sm tracking-wide uppercase line-clamp-1 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                EduUniverse
              </span>
            )}
          </div>
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors duration-200"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
            const Icon = item.icon;

            return (
              <Link 
                key={item.path} 
                href={item.path}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive 
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/25' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && <span>{item.name}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Info & Actions */}
      <div className="p-4 border-t border-purple-500/10 space-y-4">
        {/* User Card */}
        <div className="flex items-center gap-3 overflow-hidden">
          <img 
            src={user.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=80'} 
            alt={user.name} 
            className="w-10 h-10 rounded-full border border-purple-500/20 object-cover flex-shrink-0"
          />
          {!collapsed && (
            <div className="overflow-hidden">
              <h4 className="font-bold text-white text-xs truncate">{user.name}</h4>
              <span className="text-[10px] text-purple-400 font-bold bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">
                {roleLabel}
              </span>
            </div>
          )}
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors duration-200"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}
export default AppSidebar;
