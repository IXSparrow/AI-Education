import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
  heightClassName?: string;
}

export function LoadingState({ message = 'Loading workspace...', heightClassName = 'min-h-[300px]' }: LoadingStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center ${heightClassName} gap-3`}>
      <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
      <span className="text-sm text-slate-400 font-medium">{message}</span>
    </div>
  );
}

// components/EmptyState.tsx
import { FolderOpen } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
}

export function EmptyState({ 
  title = 'No records found', 
  description = 'There are no active entries here yet. Add a new one to get started!', 
  actionText, 
  onAction 
}: EmptyStateProps) {
  return (
    <div className="glass-panel p-8 rounded-2xl text-center space-y-4 max-w-md mx-auto border border-slate-800/40">
      <div className="p-3 w-12 h-12 bg-slate-900 rounded-xl mx-auto flex items-center justify-center border border-slate-800 text-slate-500">
        <FolderOpen className="w-6 h-6" />
      </div>
      <div className="space-y-1">
        <h4 className="font-bold text-white text-md">{title}</h4>
        <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
      </div>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition-colors duration-200"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
