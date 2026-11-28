'use client';

import { 
  Loader2, 
  AlertCircle, 
  FolderOpen, 
  Inbox, 
  HelpCircle 
} from 'lucide-react';

export function LoadingSpinner({ size = 'md', className = '' }) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  return (
    <div className={`flex items-center justify-center p-4 ${className}`}>
      <Loader2 className={`${sizeClasses[size] || sizeClasses.md} text-[#6A00F4] animate-spin`} />
    </div>
  );
}

export const Spinner = LoadingSpinner;

export function ErrorState({ title = 'Error Encountered', message = 'Something went wrong while processing your request.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-white border border-slate-200 rounded-2xl my-4 shadow-xs">
      <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 mb-3 shadow-xs">
        <AlertCircle className="w-6 h-6 stroke-[2.2]" />
      </div>
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      <p className="text-xs text-slate-500 mt-1 max-w-md">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 px-4 py-2 rounded-xl bg-[#6A00F4] text-white text-xs font-semibold hover:bg-[#5400C7] transition shadow-xs"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ 
  icon: Icon = Inbox,
  title = 'No records found', 
  description = 'There are no active records in this view.', 
  action 
}) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-dashed border-slate-200 rounded-2xl my-4">
      <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-400 mb-3 shadow-2xs">
        <Icon className="w-6 h-6 stroke-[1.8] text-slate-500" />
      </div>
      <h3 className="text-sm font-bold text-slate-800">{title}</h3>
      <p className="text-xs text-slate-500 mt-1 max-w-sm">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
