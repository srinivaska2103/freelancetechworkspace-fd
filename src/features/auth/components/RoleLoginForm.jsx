'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { extractCompanySlugFromPath, extractActiveCompanySlug, formatCompanyName } from '@/utils/companyHelper';
import { ROLE_PORTALS, ROLE_PORTAL_LIST } from '@/constants/rolePortals';
import { 
  Mail, 
  ArrowRight, 
  AlertCircle, 
  ArrowLeft, 
  RefreshCw, 
  KeyRound, 
  Lock, 
  Eye, 
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Building2,
  UserCheck
} from 'lucide-react';

export function RoleLoginForm({ portalRole = 'employee' }) {
  const currentPortal = ROLE_PORTALS[portalRole] || ROLE_PORTALS.employee;
  const { sendOtp, verifyOtp, login, submitting, authError, setAuthError } = useAuth();
  
  const pathname = usePathname();
  const router = useRouter();
  const rawCompanySlug = extractActiveCompanySlug(pathname);
  const companySlug = rawCompanySlug || '';
  const companyBrand = formatCompanyName(companySlug || 'Workspace');

  // View states: 'EMAIL_OTP' | 'VERIFY_OTP' | 'PASSWORD_LOGIN'
  const [step, setStep] = useState('EMAIL_OTP');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);

  // OTP state (6 separate digit boxes)
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef([]);

  // Timer states
  const [cooldown, setCooldown] = useState(0);
  const [expiryCountdown, setExpiryCountdown] = useState(300);

  // Cooldown & Expiry countdown timers
  useEffect(() => {
    let timer;
    if (step === 'VERIFY_OTP') {
      timer = setInterval(() => {
        setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
        setExpiryCountdown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step]);

  // Focus first OTP input
  useEffect(() => {
    if (step === 'VERIFY_OTP' && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [step]);

  // Format MM:SS
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Handle Send OTP
  const handleSendOtp = async (e) => {
    e?.preventDefault();
    if (!email || !email.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }

    setAuthError(null);
    const res = await sendOtp(email.trim());
    if (res?.success) {
      setStep('VERIFY_OTP');
      setCooldown(res.data?.cooldownSeconds || 60);
      setExpiryCountdown(res.data?.expiresInSeconds || 300);
      setOtpDigits(['', '', '', '', '', '']);
    }
  };

  // Handle Resend OTP
  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    setAuthError(null);
    const res = await sendOtp(email.trim());
    if (res?.success) {
      setCooldown(60);
      setExpiryCountdown(300);
      setOtpDigits(['', '', '', '', '', '']);
      if (inputRefs.current[0]) inputRefs.current[0].focus();
    }
  };

  // Handle OTP digit changes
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

  // Handle Verify OTP
  const handleVerifyOtp = async (e) => {
    e?.preventDefault();
    if (submitting) return;
    const otpCode = otpDigits.join('');
    if (otpCode.length !== 6) {
      setAuthError('Please enter the complete 6-digit verification code.');
      return;
    }
    setAuthError(null);
    await verifyOtp(email.trim(), otpCode, currentPortal.roleKey);
  };

  // Handle Password login
  const handlePasswordLogin = async (e) => {
    e?.preventDefault();
    if (!password) {
      setAuthError('Please enter your password.');
      return;
    }
    setAuthError(null);
    await login({
      email: email.trim(),
      password,
      requestedRole: currentPortal.roleKey,
      rememberMe: rememberDevice
    });
  };

  const handleRoleSelect = (targetSlug) => {
    setAuthError(null);
    if (companySlug) {
      router.push(`/${companySlug}/login/${targetSlug}`);
    } else {
      router.push(`/login/${targetSlug}`);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4">
      {/* Modern Dual-Pane Elevated Container */}
      <div className="bg-white/95 backdrop-blur-md rounded-[28px] border border-slate-200/90 shadow-[0_24px_70px_-12px_rgba(15,23,42,0.12),0_8px_20px_-8px_rgba(15,23,42,0.06)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        
        {/* Left Side: Modern Interactive Role Selector & Brand Showcase (5 cols) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-50 via-[#F8F7FD] to-purple-50/50 p-7 sm:p-9 border-b lg:border-b-0 lg:border-r border-slate-200/80 flex flex-col justify-between">
          <div>
            {/* Top Logo & System Tag */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-2xl bg-white shadow-xs border border-slate-200/80 flex items-center justify-center p-2 overflow-hidden">
                <img
                  src="/freelance-logo.png"
                  alt="Vexa Tech Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="text-sm font-black tracking-tight text-slate-900 uppercase">
                  {companyBrand.main} <span className="text-[#6A00F4]">{companyBrand.highlight}</span>
                </div>
                <div className="text-[11px] font-semibold text-slate-400">Office Management Suite</div>
              </div>
            </div>

            <div className="mb-5">
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Select Role Portal</h2>
              <p className="text-xs text-slate-500 mt-0.5">Choose your assigned security clearance to sign in</p>
            </div>

            {/* Role List Cards matching exact UI design reference */}
            <div className="space-y-2.5">
              {ROLE_PORTAL_LIST.map((p) => {
                const isSelected = p.slug === currentPortal.slug;
                return (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => handleRoleSelect(p.slug)}
                    className={`w-full text-left p-3.5 rounded-[16px] border transition-all duration-200 cursor-pointer flex flex-col justify-center ${
                      isSelected
                        ? 'bg-[#6A00F4] text-white border-[#6A00F4] shadow-lg shadow-purple-600/25 scale-[1.01]'
                        : 'bg-white hover:bg-slate-50/90 text-slate-900 border-slate-200/90 shadow-2xs hover:border-purple-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-bold text-[13px] tracking-tight ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                        {p.title}
                      </span>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                      )}
                    </div>
                    <p className={`text-[11px] mt-0.5 leading-snug line-clamp-1 ${
                      isSelected ? 'text-purple-100' : 'text-slate-400'
                    }`}>
                      {p.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Security Note */}
          <div className="pt-6 mt-6 border-t border-slate-200/70 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              End-to-End Encrypted Auth
            </span>
            <span className="font-semibold text-slate-500">v2.4 LTS</span>
          </div>
        </div>

        {/* Right Side: Sleek Authentication Form (7 cols) */}
        <div className="lg:col-span-7 p-7 sm:p-12 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto">
            
            {/* Active Portal Header Badge */}
            <div className="mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2EAFE] text-[#6A00F4] text-xs font-bold mb-3 border border-purple-100 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-[#6A00F4] animate-pulse"></span>
                <span>{currentPortal.title}</span>
              </div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900">
                {step === 'VERIFY_OTP' ? 'Enter Verification Code' : 'Welcome to Workspace'}
              </h1>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {step === 'VERIFY_OTP'
                  ? 'We sent a 6-digit one-time passcode to your registered email'
                  : currentPortal.description}
              </p>
            </div>

            {/* Error Message Alert */}
            {authError && (
              <div className="mb-6 p-4 rounded-2xl bg-rose-50/80 border border-rose-200 text-rose-700 text-xs flex flex-col gap-2 leading-relaxed animate-in fade-in">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span className="font-semibold">{authError}</span>
                </div>
                {authError.includes('Role mismatch') && (
                  <div className="text-[11px] text-rose-600 pl-6.5 font-medium">
                    Please click on your assigned role from the left menu to sign in.
                  </div>
                )}
                {(authError.toLowerCase().includes('no active') || authError.toLowerCase().includes('expired') || authError.toLowerCase().includes('new one')) && step === 'VERIFY_OTP' && (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className="self-start text-[11px] font-bold text-[#6A00F4] hover:underline cursor-pointer"
                  >
                    Click here to request a fresh verification code →
                  </button>
                )}
              </div>
            )}

            {/* STEP 1: EMAIL OTP SCREEN */}
            {step === 'EMAIL_OTP' && (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Registered Corporate / Staff Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@gmail.com or corporate email"
                      autoComplete="email"
                      required
                      className="w-full pl-10 pr-4 py-3 text-xs rounded-xl border border-slate-200 bg-slate-50/60 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-[#6A00F4] focus:bg-white transition-all shadow-2xs"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600 select-none font-medium">
                    <input
                      type="checkbox"
                      checked={rememberDevice}
                      onChange={(e) => setRememberDevice(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-[#6A00F4] focus:ring-[#6A00F4]"
                    />
                    <span>Remember this device</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      setStep('PASSWORD_LOGIN');
                    }}
                    className="text-xs font-bold text-[#6A00F4] hover:text-[#5400C7] hover:underline cursor-pointer"
                  >
                    Use Password
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] active:scale-[0.99] text-white text-xs font-bold shadow-lg shadow-purple-600/25 disabled:opacity-50 transition-all cursor-pointer mt-2"
                >
                  {submitting ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Send Verification Code</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* SaaS Signup Link: Only show on root /login or when no company is in context */}
                {!companySlug && (
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Need to register a new company?</span>
                    <Link
                      href="/signup"
                      className="font-bold text-[#6A00F4] hover:text-[#5400C7] hover:underline transition"
                    >
                      Register Company &rarr;
                    </Link>
                  </div>
                )}
              </form>
            )}

            {/* STEP 2: VERIFY OTP SCREEN */}
            {step === 'VERIFY_OTP' && (
              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-center">
                  <span className="text-xs text-slate-500 font-medium">Code sent to </span>
                  <span className="text-xs font-bold text-slate-900">{email}</span>
                </div>

                <div className="flex justify-between gap-2.5 py-1">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => (inputRefs.current[idx] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      className="w-12 h-14 text-center text-xl font-black font-mono rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#6A00F4] focus:bg-white focus:border-transparent transition shadow-2xs"
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                  <span>Code expires in:</span>
                  <span className="font-bold text-rose-600 font-mono text-xs">{formatTime(expiryCountdown)}</span>
                </div>

                <button
                  type="submit"
                  disabled={submitting || otpDigits.join('').length !== 6 || expiryCountdown === 0}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] active:scale-[0.99] text-white text-xs font-bold shadow-lg shadow-purple-600/25 disabled:opacity-50 transition-all cursor-pointer"
                >
                  {submitting ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <KeyRound className="w-4 h-4" />
                      <span>Verify &amp; Enter Portal</span>
                    </>
                  )}
                </button>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      setStep('EMAIL_OTP');
                    }}
                    className="text-slate-500 hover:text-slate-900 flex items-center gap-1 font-semibold transition cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Change email</span>
                  </button>

                  <button
                    type="button"
                    disabled={cooldown > 0 || submitting}
                    onClick={handleResendOtp}
                    className="text-[#6A00F4] hover:text-[#5400C7] font-bold disabled:text-slate-300 disabled:cursor-not-allowed transition cursor-pointer"
                  >
                    {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: PASSWORD LOGIN SCREEN */}
            {step === 'PASSWORD_LOGIN' && (
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Official Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@gmail.com or corporate email"
                      autoComplete="email"
                      required
                      className="w-full pl-10 pr-4 py-3 text-xs rounded-xl border border-slate-200 bg-slate-50/60 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-[#6A00F4] focus:bg-white transition shadow-2xs"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      Password
                    </label>
                    <Link
                      href="/forgot-password"
                      className="text-[11px] font-bold text-[#6A00F4] hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your security password"
                      autoComplete="current-password"
                      required
                      className="w-full pl-10 pr-10 py-3 text-xs rounded-xl border border-slate-200 bg-slate-50/60 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-[#6A00F4] focus:bg-white transition shadow-2xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600 select-none font-medium">
                    <input
                      type="checkbox"
                      checked={rememberDevice}
                      onChange={(e) => setRememberDevice(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-[#6A00F4] focus:ring-[#6A00F4]"
                    />
                    <span>Remember this device</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      setStep('EMAIL_OTP');
                    }}
                    className="text-xs font-bold text-[#6A00F4] hover:text-[#5400C7] hover:underline cursor-pointer"
                  >
                    Use Email OTP
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] active:scale-[0.99] text-white text-xs font-bold shadow-lg shadow-purple-600/25 disabled:opacity-50 transition-all cursor-pointer mt-2"
                >
                  {submitting ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Sign In to {currentPortal.title}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* SaaS Signup Link: Only show on root /login or when no company is in context */}
                {!companySlug && (
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Need to register a new company?</span>
                    <Link
                      href="/signup"
                      className="font-bold text-[#6A00F4] hover:text-[#5400C7] hover:underline transition"
                    >
                      Register Company &rarr;
                    </Link>
                  </div>
                )}
              </form>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
