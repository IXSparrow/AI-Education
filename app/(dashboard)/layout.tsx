import React from 'react';
import { AppSidebar } from '@/components/AppSidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[#060813]">
      {/* Platform Sidebar */}
      <AppSidebar />
      
      {/* Scrollable Workspace */}
      <main className="flex-1 overflow-y-auto h-screen p-6 md:p-8 custom-scrollbar">
        <div className="max-w-6xl mx-auto space-y-8">
          {children}
        </div>
      </main>
    </div>
  );
}
