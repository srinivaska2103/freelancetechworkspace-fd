'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { changePasswordSchema } from '../validation/auth.validation';
import authService from '../services/auth.service';
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import { PrimaryButton } from '@/components/common/Buttons';

export function ChangePasswordForm({ onSuccess }) {
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(changePasswordSchema)
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    setErrorMessage(null);
    setSuccess(false);

    try {
      await authService.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword
      });
      setSuccess(true);
      reset();
      if (onSuccess) onSuccess();
    } catch (err) {
      setErrorMessage(err.response?.data?.message || err.message || 'Failed to change password. Please verify current password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full space-y-4">
      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>Password updated successfully!</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Current Password */}
        <div className="space-y-1 text-left">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Current Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter current password"
              {...register('currentPassword')}
              className={`w-full pl-10 pr-10 py-2 text-xs rounded-xl border bg-white dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6A00F4] focus:border-transparent transition ${
                errors.currentPassword ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.currentPassword && (
            <p className="text-[11px] text-rose-500 font-medium">{errors.currentPassword.message}</p>
          )}
        </div>

        {/* New Password */}
        <div className="space-y-1 text-left">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            New Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Minimum 8 characters"
              {...register('newPassword')}
              className={`w-full pl-10 pr-4 py-2 text-xs rounded-xl border bg-white dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6A00F4] focus:border-transparent transition ${
                errors.newPassword ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'
              }`}
            />
          </div>
          {errors.newPassword && (
            <p className="text-[11px] text-rose-500 font-medium">{errors.newPassword.message}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-1 text-left">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Confirm New Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Re-type new password"
              {...register('confirmPassword')}
              className={`w-full pl-10 pr-4 py-2 text-xs rounded-xl border bg-white dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6A00F4] focus:border-transparent transition ${
                errors.confirmPassword ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'
              }`}
            />
          </div>
          {errors.confirmPassword && (
            <p className="text-[11px] text-rose-500 font-medium">{errors.confirmPassword.message}</p>
          )}
        </div>

        <PrimaryButton type="submit" isLoading={submitting} className="w-full mt-2 py-2 text-xs">
          Update Security Credentials
        </PrimaryButton>
      </form>
    </div>
  );
}

