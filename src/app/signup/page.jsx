'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Building2, 
  User, 
  Mail, 
  ArrowRight, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { apiClient } from '@/services/api';
import { setActiveSession } from '@/utils/sessionStorageHelper';

export default function SignupPage() {
  const router = useRouter();

  // Step: 'REGISTRATION' | 'OTP_VERIFICATION'
  const [step, setStep] = useState('REGISTRATION');

  // Form Fields (ONLY 1. Company Name, 2. CEO Name, 3. CEO Email Address)
  const [companyName, setCompanyName] = useState('');
  const [ceoName, setCeoName] = useState('');
  const [email, setEmail] = useState('');

  // OTP Verification state
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef([]);
  const [cooldown, setCooldown] = useState(0);
  const [expiryCountdown, setExpiryCountdown] = useState(300);

  // Status & Feedback
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Timers for cooldown & expiry countdown
  useEffect(() => {
    let timer;
    if (step === 'OTP_VERIFICATION') {
      timer = setInterval(() => {
        setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
        setExpiryCountdown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step]);

  // Focus first digit box when switching to OTP verification
  useEffect(() => {
    if (step === 'OTP_VERIFICATION' && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [step]);

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // 1. Submit Registration Form -> Send OTP
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!companyName.trim() || companyName.trim().length < 2) {
      setError('Please enter a valid Company Name (minimum 2 characters).');
      return;
    }
    if (!ceoName.trim() || ceoName.trim().length < 2) {
      setError('Please enter the CEO / Founder Full Name.');
      return;
    }
    if (!email.trim() || !email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid CEO corporate or business email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiClient.post('/auth/signup', {
        companyName: companyName.trim(),
        ceoName: ceoName.trim(),
        email: email.trim().toLowerCase()
      });

      if (res?.data?.success) {
        setStep('OTP_VERIFICATION');
        setCooldown(res.data.cooldownSeconds || 60);
        setExpiryCountdown(res.data.expiresInSeconds || 300);
        setOtpDigits(['', '', '', '', '', '']);
        setSuccessMsg(res.data.message || 'Verification code sent to your email.');
      } else {
        throw new Error(res?.data?.message || 'Failed to submit registration.');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Registration failed. Please try again.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // 2. Resend OTP
  const handleResendOtp = async () => {
    if (cooldown > 0 || submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      const res = await apiClient.post('/auth/signup', {
        companyName: companyName.trim(),
        ceoName: ceoName.trim(),
        email: email.trim().toLowerCase()
      });

      if (res?.data?.success) {
        setCooldown(60);
        setExpiryCountdown(300);
        setOtpDigits(['', '', '', '', '', '']);
        setSuccessMsg('A fresh verification code has been dispatched to your email.');
        if (inputRefs.current[0]) inputRefs.current[0].focus();
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to resend code.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // 3. Handle OTP digit typing
  const handleOtpChange = (index, value) => {
    const cleanVal = value.replace(/\D/g, '');
    if (cleanVal.length > 1) {
      const pasted = cleanVal.slice(0, 6).split('');
      const updated = [...otpDigits];
      pasted.forEach((char, i) => {
        if (index + i < 6) updated[index + i] = char;
      });
      setOtpDigits(updated);
      const nextIndex = Math.min(index + pasted.length, 5);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    const updated = [...otpDigits];
    updated[index] = cleanVal ? cleanVal[0] : '';
    setOtpDigits(updated);

    if (cleanVal && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // 4. Verify OTP & Launch Company
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const otpCode = otpDigits.join('');
    if (otpCode.length !== 6) {
      setError('Please enter the full 6-digit verification code.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const res = await apiClient.post('/auth/verify-signup-otp', {
        email: email.trim().toLowerCase(),
        otp: otpCode
      });

      if (res?.data?.success && res?.data?.data) {
        const { user, accessToken, redirectPath, company } = res.data.data;

        // Store tab-isolated session in sessionStorage
        setActiveSession(user, accessToken);

        // Redirect to new company CEO dashboard
        const destination = redirectPath || `/${company.companySlug}/ceo/dashboard`;
        window.location.href = destination;
      } else {
        throw new Error(res?.data?.message || 'Verification failed.');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Invalid or expired verification code.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex items-center justify-center p-4 sm:p-6 selection:bg-[#873CE8] selection:text-white">
      <div className="w-full max-w-md mx-auto">
        
        {/* Clean, Modern Elevated Form Card */}
        <div className="bg-white rounded-2xl border border-[#E9E5EF] shadow-xs p-7 sm:p-9 transition-all">
          
          {step === 'REGISTRATION' ? (
            <div>
              {/* Header */}
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0E5FF] text-[#873CE8] text-[11px] font-semibold uppercase tracking-wider mb-3">
                  <Building2 className="w-3.5 h-3.5" />
                  New Company Registration
                </div>
                <h1 className="text-xl font-bold text-[#211B2C] tracking-tight">Create Company Account</h1>
                <p className="text-xs text-[#777281] mt-1">
                  Enter your organization details. The CEO role will be assigned automatically.
                </p>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{error}</span>
                </div>
              )}

              {/* Form (Only 3 inputs) */}
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                {/* 1. Company Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Company Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Acme Technologies Inc."
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E9E5EF] text-[#211B2C] text-xs font-medium placeholder:text-[#9B96A5] focus:outline-none focus:ring-2 focus:ring-[#873CE8]/15 focus:border-[#873CE8] transition-all bg-[#F8F7FC] focus:bg-white"
                    />
                  </div>
                </div>

                {/* 2. CEO Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    CEO / Founder Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex Morgan"
                      value={ceoName}
                      onChange={(e) => setCeoName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E9E5EF] text-[#211B2C] text-xs font-medium placeholder:text-[#9B96A5] focus:outline-none focus:ring-2 focus:ring-[#873CE8]/15 focus:border-[#873CE8] transition-all bg-[#F8F7FC] focus:bg-white"
                    />
                  </div>
                </div>

                {/* 3. CEO Email Address */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    CEO Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      required
                      placeholder="e.g. alex@acme.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E9E5EF] text-[#211B2C] text-xs font-medium placeholder:text-[#9B96A5] focus:outline-none focus:ring-2 focus:ring-[#873CE8]/15 focus:border-[#873CE8] transition-all bg-[#F8F7FC] focus:bg-white"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    A single-use 6-digit OTP will be sent to this email to verify company ownership.
                  </p>
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-4 rounded-xl bg-[#6A00F4] hover:bg-[#5800CC] active:scale-[0.99] text-white text-xs font-bold tracking-wide shadow-lg shadow-purple-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Sending Verification Code...</span>
                      </>
                    ) : (
                      <>
                        <span>Verify &amp; Register Company</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Step 2: OTP Verification */
            <div>
              <button
                type="button"
                onClick={() => setStep('REGISTRATION')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors mb-5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Change Details
              </button>

              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-[#6A00F4] text-[11px] font-bold uppercase tracking-wider mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Security Verification
                </div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Enter 6-Digit OTP</h1>
                <p className="text-xs text-slate-500 mt-1.5">
                  We sent a single-use verification code to <strong className="text-slate-900">{email}</strong> for <strong>{companyName}</strong>.
                </p>
              </div>

              {error && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{error}</span>
                </div>
              )}

              {successMsg && !error && (
                <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{successMsg}</span>
                </div>
              )}

              <form onSubmit={handleVerifyOtp} className="space-y-6">
                {/* 6 Digit Input Boxes */}
                <div className="flex justify-between items-center gap-2 sm:gap-3 max-w-sm mx-auto">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => (inputRefs.current[idx] = el)}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      className="w-12 h-14 sm:w-13 sm:h-15 text-center text-xl font-black text-slate-900 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-[#6A00F4] focus:bg-white focus:outline-none focus:ring-4 focus:ring-purple-500/10 transition-all"
                    />
                  ))}
                </div>

                {/* Timer & Resend */}
                <div className="flex items-center justify-between text-xs pt-1 px-1">
                  <span className="text-slate-400 font-medium">
                    Expires in: <strong className="text-slate-700 font-mono">{formatTime(expiryCountdown)}</strong>
                  </span>

                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={cooldown > 0 || submitting}
                    className="font-bold text-[#6A00F4] hover:text-[#5800CC] disabled:text-slate-300 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    {cooldown > 0 ? `Resend Code (${cooldown}s)` : 'Resend Code'}
                  </button>
                </div>

                {/* Verify Button */}
                <div>
                  <button
                    type="submit"
                    disabled={submitting || otpDigits.join('').length !== 6}
                    className="w-full py-3.5 px-4 rounded-xl bg-[#6A00F4] hover:bg-[#5800CC] active:scale-[0.99] text-white text-xs font-bold tracking-wide shadow-lg shadow-purple-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Provisioning Company Workspace...</span>
                      </>
                    ) : (
                      <>
                        <span>Activate Company &amp; Open CEO Dashboard</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
