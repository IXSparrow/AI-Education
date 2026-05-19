'use client';

import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

interface DataPoint {
  name: string; // subject / chapter / date
  mastery: number;
  weakness?: number;
}

interface AnalyticsChartProps {
  data: DataPoint[];
  type?: 'area' | 'bar';
  title?: string;
}

export function AnalyticsChart({ data, type = 'area', title }: AnalyticsChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-slate-900/20 border border-slate-800 rounded-2xl">
        <span className="text-slate-500 text-sm">No performance analytics data available yet.</span>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 rounded-2xl space-y-4">
      {title && <h3 className="font-bold text-white text-md tracking-tight">{title}</h3>}
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {type === 'area' ? (
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMastery" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorWeakness" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 100]} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0d111e', borderColor: '#334155', borderRadius: '12px' }}
                labelStyle={{ fontWeight: 'bold', color: '#fff' }}
              />
              <Area type="monotone" dataKey="mastery" stroke="#a855f7" strokeWidth={2} fillOpacity={1} fill="url(#colorMastery)" name="Mastery" />
              {data[0]?.weakness !== undefined && (
                <Area type="monotone" dataKey="weakness" stroke="#ef4444" strokeWidth={1.5} fillOpacity={1} fill="url(#colorWeakness)" name="Weakness" />
              )}
            </AreaChart>
          ) : (
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 100]} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0d111e', borderColor: '#334155', borderRadius: '12px' }}
                labelStyle={{ fontWeight: 'bold', color: '#fff' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Bar dataKey="mastery" fill="#a855f7" radius={[4, 4, 0, 0]} name="Mastery Score" />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
export default AnalyticsChart;
