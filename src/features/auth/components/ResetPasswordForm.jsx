'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { resetPasswordSchema } from '../validation/auth.validation';
import authService from '../services/auth.service';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import { PrimaryButton } from '@/components/common/Buttons';

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tokenFromUrl = searchParams?.get('token') || '';

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: tokenFromUrl,
      newPassword: '',
      confirmPassword: ''
    }
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    setErrorMessage(null);

    try {
      await authService.resetPassword({
        token: data.token,
        newPassword: data.newPassword
      });
      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 2500);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || err.message || 'Failed to reset password. The token may be expired or invalid.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-8">
      {/* Header */}
      <div className="flex flex-col items-center text-center mb-6">
        <div className="w-12 h-12 rounded-xl bg-[#F2EAFE] dark:bg-blue-950/50 text-[#6A00F4] flex items-center justify-center font-extrabold text-lg mb-3">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Create New Password
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
          Your new password must be at least 8 characters long.
        </p>
      </div>

      {success && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
          <span>Password reset successfully! Redirecting you to sign in...</span>
        </div>
      )}

      {errorMessage && (
        <div className="mb-6 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400 text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {!success && (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Token input (hidden or editable if missing in url) */}
          {!tokenFromUrl && (
            <div className="space-y-1 text-left">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Reset Token
              </label>
              <input
                type="text"
                placeholder="Paste token from email"
                {...register('token')}
                className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
              {errors.token && (
                <p className="text-[11px] text-rose-500 font-medium">{errors.token.message}</p>
              )}
            </div>
          )}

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
                className={`w-full pl-10 pr-10 py-2 text-xs rounded-xl border bg-white dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6A00F4] focus:border-transparent transition ${
                  errors.newPassword ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'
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

          <PrimaryButton
            type="submit"
            isLoading={submitting}
            className="w-full mt-2 py-2.5 text-xs shadow-md shadow-[#6A00F4]/20"
          >
            Update Password
          </PrimaryButton>
        </form>
      )}

      <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
        <Link
          href="/login"
          className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-[#6A00F4]"
        >
          Return to Sign In
        </Link>
      </div>
    </div>
  );
}

