import { Loader2 } from 'lucide-react';

export default function DashboardLoading() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 bg-white dark:bg-[#14132B] p-6 rounded-3xl border border-[#E8E6F0] dark:border-[#262447] shadow-sm max-w-xs w-full text-center">
        <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 shadow-md border border-slate-200 overflow-hidden">
          <img src="/brand-icon.png" alt="Freelance Tech" className="w-full h-full object-contain" />
        </div>
        <div className="flex items-center gap-2 mt-1">
          <Loader2 className="w-4 h-4 text-[#6A00F4] animate-spin" />
          <p className="text-xs text-[#71718A] font-medium tracking-tight">Loading page...</p>
        </div>
      </div>
    </div>
  );
}

