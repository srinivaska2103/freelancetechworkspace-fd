import { Loader2 } from 'lucide-react';
import Image from 'next/image';

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#F7F7FB] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 bg-white p-8 rounded-3xl border border-[#E8E6F0] shadow-sm max-w-xs w-full text-center">
        <div className="w-16 h-16 rounded-2xl bg-white border border-[#E8E6F0] shadow-md p-2 flex items-center justify-center overflow-hidden relative">
          <Image src="/brand-icon.png" alt="Freelance Tech" width={64} height={64} priority unoptimized className="w-full h-full object-contain" />
        </div>
        <div className="flex items-center gap-2 mt-2">
          <Loader2 className="w-4 h-4 text-[#6A00F4] animate-spin" />
          <p className="text-xs text-[#71718A] font-medium tracking-tight">Loading Workspace...</p>
        </div>
      </div>
    </div>
  );
}

