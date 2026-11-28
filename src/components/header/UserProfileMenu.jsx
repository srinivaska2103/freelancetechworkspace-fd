'use client';

import { User, Settings, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store';
import Link from 'next/link';

export function UserProfileMenu({ isOpen, onClose }) {
  const { user, logout } = useAuthStore();

  if (!isOpen) return null;

  return (
    <div className="absolute right-0 top-12 w-64 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-100">
      {/* User Info Header */}
      <div className="p-4 border-b border-slate-100 text-left bg-slate-50/50">
        <div className="font-bold text-xs text-slate-900">
          {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'Corporate User'}
        </div>
        <div className="text-[11px] text-slate-500 truncate mt-0.5 font-mono">
          {user?.email || 'authenticated'}
        </div>
        <div className="inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F2EAFE] text-[#6A00F4] border border-[#E9D5FF]">
          Role: {user?.role || 'EMPLOYEE'}
        </div>
      </div>

      {/* Navigation Links */}
      <div className="p-2 space-y-0.5 text-left text-xs">
        <Link
          href="/settings"
          onClick={onClose}
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100 transition"
        >
          <User className="w-4 h-4 text-slate-400" />
          <span>My Profile</span>
        </Link>
        <Link
          href="/settings"
          onClick={onClose}
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100 transition"
        >
          <Settings className="w-4 h-4 text-slate-400" />
          <span>Account Settings</span>
        </Link>
      </div>

      {/* Logout */}
      <div className="p-2 border-t border-slate-100 text-left">
        <button
          onClick={() => {
            onClose();
            logout();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-rose-600 hover:bg-rose-50 text-xs font-semibold transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}

