'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath, formatCompanyName } from '@/utils/companyHelper';
import { Mail, ArrowRight, ShieldCheck, AlertCircle, ArrowLeft, RefreshCw, KeyRound, Lock, Eye, EyeOff } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '@/components/common/Buttons';

export function LoginForm() {
  const { sendOtp, verifyOtp, login, submitting, authError, setAuthError } = useAuth();
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname);
  const companyBrand = formatCompanyName(companySlug);
  
  // View states: 'EMAIL_OTP' | 'VERIFY_OTP' | 'PASSWORD_LOGIN'
  const [step, setStep] = useState('EMAIL_OTP');
  const [email, setEmail] = useState('');
  const [rememberDevice, setRememberDevice] = useState(true);
  
  // OTP state (6 separate digit boxes)
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef([]);

  // Timer states
  const [cooldown, setCooldown] = useState(0);
  const [expiryCountdown, setExpiryCountdown] = useState(300); // 5 minutes

  // Password fallback state (for employee login)
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Mask destination email: s***3@gmail.com
  const getMaskedEmail = (val) => {
    if (!val || !val.includes('@')) return val;
    const [local, domain] = val.split('@');
    if (local.length <= 2) return `${local[0]}***@${domain}`;
    return `${local[0]}***${local[local.length - 1]}@${domain}`;
  };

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

  // Focus first OTP input when entering OTP screen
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
    // Only accept numeric digit
    const cleanVal = value.replace(/\D/g, '');
    
    // Support multi-digit paste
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

    // Auto-advance
    if (cleanVal && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle backspace navigation in OTP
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
    await verifyOtp(email.trim(), otpCode);
  };

  // Handle standard password login for employees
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
      rememberMe: rememberDevice
    });
  };

  return (
    <div className="w-full max-w-[440px] mx-auto transition-all duration-300">
      {/* Light Theme Card: #FFFFFF, 12-16px border-radius, subtle border & shadow */}
      <div className="bg-[#FFFFFF] border border-[#E8E6F0] rounded-[16px] shadow-[0_10px_25px_-5px_rgba(15,23,42,0.06),0_8px_10px_-6px_rgba(15,23,42,0.04)] p-8 sm:p-10 text-left">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-white border border-[#E8E6F0] shadow-sm flex items-center justify-center p-2 mb-4 overflow-hidden">
            <img
              src="/freelance-logo.png"
              alt="Freelance Tech Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#17172B]">
            {step === 'VERIFY_OTP' ? 'Verify Your Gmail' : 'Workspace Login'}
          </h1>
          <p className="text-[13px] text-[#71718A] mt-1.5 leading-snug">
            {step === 'VERIFY_OTP'
              ? 'Enter the 6-digit verification code sent to your Gmail / registered address'
              : `Sign in securely to your ${companyBrand.full} workspace.`}
          </p>
        </div>

        {/* Error Alert */}
        {authError && (
          <div className="mb-6 p-3.5 rounded-[12px] bg-rose-50 border border-rose-200 text-rose-700 text-xs flex flex-col gap-2 leading-relaxed">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span className="font-medium">{authError}</span>
            </div>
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
          <form onSubmit={handleSendOtp} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#17172B]">
                Registered Gmail / Corporate Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#71718A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com or corporate email"
                  autoComplete="email"
                  required
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-[12px] border border-[#E8E6F0] bg-[#FAFAFC] text-[#17172B] placeholder-[#71718A] focus:outline-none focus:ring-2 focus:ring-[#6A00F4] focus:bg-white transition"
                />
              </div>
            </div>

            {/* Remember Device Checkbox */}
            <div className="flex items-center justify-between pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-[#71718A] select-none">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="w-4 h-4 rounded border-[#E8E6F0] text-[#6A00F4] focus:ring-[#6A00F4]"
                />
                <span>Remember this device</span>
              </label>
            </div>

            {/* Primary Action Button: #6A00F4 */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-[12px] bg-[#6A00F4] hover:bg-purple-700 text-white text-xs font-semibold shadow-md shadow-purple-600/20 disabled:opacity-50 transition cursor-pointer"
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

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setStep('PASSWORD_LOGIN');
                }}
                className="text-xs font-medium text-[#71718A] hover:text-[#6A00F4] transition"
              >
                Sign in with Password instead
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: OTP VERIFICATION SCREEN */}
        {step === 'VERIFY_OTP' && (
          <form onSubmit={handleVerifyOtp} className="space-y-6">
            <div className="bg-[#FAFAFC] border border-[#E8E6F0] rounded-[12px] p-3 text-center">
              <span className="text-[11px] text-[#71718A] block mb-0.5">Destination Email</span>
              <span className="text-xs font-semibold text-[#17172B]">{getMaskedEmail(email)}</span>
            </div>

            {/* 6-Digit OTP Input Boxes */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-[#17172B]">
                  6-Digit Verification Code
                </label>
                <span className={`text-[11px] font-mono font-medium ${expiryCountdown < 60 ? 'text-rose-600 font-bold' : 'text-[#71718A]'}`}>
                  Expires in {formatTime(expiryCountdown)}
                </span>
              </div>

              <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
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
                    className="w-full h-12 text-center text-lg font-bold font-mono rounded-[12px] border border-[#E8E6F0] bg-[#FAFAFC] text-[#17172B] focus:outline-none focus:ring-2 focus:ring-[#6A00F4] focus:bg-white focus:border-transparent transition"
                  />
                ))}
              </div>
            </div>

            {/* Verify & Sign In Button */}
            <button
              type="submit"
              disabled={submitting || otpDigits.join('').length !== 6 || expiryCountdown === 0}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-[12px] bg-[#6A00F4] hover:bg-purple-700 text-white text-xs font-semibold shadow-md shadow-purple-600/20 disabled:opacity-50 transition cursor-pointer"
            >
              {submitting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>Verify &amp; Sign In</span>
                </>
              )}
            </button>

            {/* Action Row: Resend OTP & Change Email */}
            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setStep('EMAIL_OTP');
                }}
                className="text-[#71718A] hover:text-[#17172B] flex items-center gap-1 font-medium transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Change email</span>
              </button>

              <button
                type="button"
                disabled={cooldown > 0 || submitting}
                onClick={handleResendOtp}
                className="text-[#6A00F4] hover:text-purple-700 font-semibold disabled:text-[#94A3B8] disabled:cursor-not-allowed transition"
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: EMPLOYEE PASSWORD LOGIN (PRESERVED) */}
        {step === 'PASSWORD_LOGIN' && (
          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#17172B]">
                Registered Gmail / Corporate Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#71718A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com or corporate email"
                  autoComplete="email"
                  required
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-[12px] border border-[#E8E6F0] bg-[#FAFAFC] text-[#17172B] placeholder-[#71718A] focus:outline-none focus:ring-2 focus:ring-[#6A00F4] focus:bg-white transition"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-[#17172B]">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[11px] font-semibold text-[#6A00F4] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#71718A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full pl-10 pr-10 py-2.5 text-xs rounded-[12px] border border-[#E8E6F0] bg-[#FAFAFC] text-[#17172B] placeholder-[#71718A] focus:outline-none focus:ring-2 focus:ring-[#6A00F4] focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#71718A] hover:text-[#17172B]"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-[#71718A] select-none">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="w-4 h-4 rounded border-[#E8E6F0] text-[#6A00F4] focus:ring-[#6A00F4]"
                />
                <span>Remember this device</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-[12px] bg-[#6A00F4] hover:bg-purple-700 text-white text-xs font-semibold shadow-md shadow-purple-600/20 disabled:opacity-50 transition cursor-pointer"
            >
              {submitting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Sign In to Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setStep('EMAIL_OTP');
                }}
                className="text-xs font-medium text-[#6A00F4] hover:text-purple-700 hover:underline transition"
              >
                Use Gmail / Corporate Email OTP Login instead
              </button>
            </div>
          </form>
        )}

        {/* Security Footer Removed */}
      </div>
    </div>
  );
}
