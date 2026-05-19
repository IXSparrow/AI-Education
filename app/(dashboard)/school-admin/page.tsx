'use client';

import React, { useEffect, useState } from 'react';
import { 
  Users, Award, BarChart as ChartIcon, FileText, CheckCircle, RefreshCw, 
  Sparkles, DollarSign, School, Database, Settings, ShieldCheck
} from 'lucide-react';
import { DashboardCard } from '@/components/DashboardCard';
import { AnalyticsChart } from '@/components/AnalyticsChart';
import { LoadingState } from '@/components/LoadingState';
import { RoleGuard } from '@/components/RoleGuard';

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  async function fetchAdminData() {
    setLoading(true);
    try {
      const res = await fetch('/api/dashboard/admin');
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAdminData();
  }, []);

  if (loading) return <LoadingState message="Connecting central ops logs..." />;

  const stats = data?.superAdminStats;

  // Format Subject Performance Heatmap
  const heatmapData = data?.performanceHeatmap.map((h: any) => ({
    name: `${h.subject} (${h.grade.substring(6)})`,
    mastery: h.averageMastery
  })) || [];

  return (
    <RoleGuard allowedRoles={['SCHOOL_ADMIN', 'SUPER_ADMIN']}>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">Central Operations Control</h1>
            <p className="text-xs text-slate-400">Track platform users, subscription revenues, and AI generation load volumes.</p>
          </div>
        </div>

        {/* Core Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <DashboardCard
            title="Total Users Registered"
            value={stats?.totalUsers || 4}
            description={`${stats?.studentCount || 2} Students • ${stats?.teacherCount || 1} Teachers`}
            icon={Users}
          />
          <DashboardCard
            title="Active Schools"
            value={stats?.totalSchools || 1}
            description="Schools utilizing curriculum templates"
            icon={School}
          />
          <DashboardCard
            title="Active Subscriptions"
            value={stats?.activeSubscriptions || 0}
            description="Pro memberships currently paid"
            icon={ShieldCheck}
          />
          <DashboardCard
            title="MRR Forecast"
            value={`$${stats?.monthlyRevenue || 3980}`}
            description="Monthly recurring revenue tracking"
            icon={DollarSign}
            trend={{ value: "+8.4%", positive: true }}
          />
        </div>

        {/* AI Load Counters */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <span>AI Operations Load Balancer</span>
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-slate-950 border border-slate-900 p-4 rounded-2xl text-center space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Total Operations</span>
              <span className="text-2xl font-extrabold text-purple-400 block">{stats?.aiUsage.totalQueries || 120}</span>
            </div>
            <div className="bg-slate-950 border border-slate-900 p-4 rounded-2xl text-center space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Tutor Doubts</span>
              <span className="text-2xl font-extrabold text-blue-400 block">{stats?.aiUsage.tutorChats || 0}</span>
            </div>
            <div className="bg-slate-950 border border-slate-900 p-4 rounded-2xl text-center space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Notes Made</span>
              <span className="text-2xl font-extrabold text-emerald-400 block">{stats?.aiUsage.notesGenerated || 0}</span>
            </div>
            <div className="bg-slate-950 border border-slate-900 p-4 rounded-2xl text-center space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Quizzes Made</span>
              <span className="text-2xl font-extrabold text-amber-400 block">{stats?.aiUsage.quizzesGenerated || 0}</span>
            </div>
            <div className="bg-slate-950 border border-slate-900 p-4 rounded-2xl text-center space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Parent Reports</span>
              <span className="text-2xl font-extrabold text-rose-400 block">{stats?.aiUsage.reportsGenerated || 0}</span>
            </div>
          </div>
        </div>

        {/* Charts & Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Heatmap (Left 2 cols) */}
          <div className="lg:col-span-2">
            <AnalyticsChart 
              data={heatmapData} 
              type="bar" 
              title="Classroom Performance Mastery Heatmap (Average score per subject)" 
            />
          </div>

          {/* Subscriptions breakdown */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ChartIcon className="w-5 h-5 text-purple-400" />
                <span>Subscription Shares</span>
              </h3>

              <div className="space-y-3">
                {data?.subscriptionPlanBreakdown.map((plan: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-slate-900 text-xs">
                    <span className="font-bold text-white">{plan.name}</span>
                    <span className="text-purple-400 font-extrabold">{plan.value} memberships</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={fetchAdminData}
              className="w-full mt-6 py-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 hover:text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Control Logs</span>
            </button>
          </div>
        </div>
      </div>
    </RoleGuard>
  );
}
