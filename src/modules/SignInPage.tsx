import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { DELTA_LOGO_URL } from '../data/seed';
import { useCrm } from '../context/CrmContext';

export const SignInPage: React.FC = () => {
  const { users, signIn } = useCrm();
  const [email, setEmail] = useState<string>('tariq.mahmood@deltasolar.pk');
  const [password, setPassword] = useState<string>('Delta@2026!');
  const [showPassword, setShowPassword] = useState(false);
  const [useTwoFactor, setUseTwoFactor] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    if (useTwoFactor && otpCode.trim().length < 6) {
      setError('Enter the 6-digit verification code.');
      return;
    }
    const matched =
      users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) ?? users[0];
    if (matched.status === 'Disabled') {
      setError('Account disabled. Contact your administrator.');
      return;
    }
    signIn(matched);
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] lg:grid lg:grid-cols-12">
      {/* Left: Clean Minimal Form */}
      <div className="flex flex-col justify-between px-8 py-10 sm:px-14 lg:col-span-5 lg:px-16">
        <div>
          <img
            src={DELTA_LOGO_URL}
            alt="Delta Solar Private Limited"
            className="h-14 w-auto object-contain"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="mx-auto my-12 w-full max-w-[360px]">
          <h1 className="font-display text-[28px] font-bold tracking-tight text-[#333333]">
            Sign in
          </h1>
          <p className="mt-1.5 text-sm text-[#808080]">
            Enter your account credentials to continue.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-[#333333]">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#808080]" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  placeholder="name@deltasolar.pk"
                  className="w-full rounded-lg border border-[#D4D7DD] bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#333333] transition-colors placeholder:text-[#A0A4AC] focus:border-[#F58220] focus:outline-none focus:ring-3 focus:ring-[#F58220]/15"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="login-password" className="text-xs font-semibold text-[#333333]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setUseTwoFactor((v) => !v)}
                  className="text-xs font-medium text-[#808080] transition-colors hover:text-[#F58220]"
                >
                  {useTwoFactor ? 'Hide 2FA' : 'Two-step code'}
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#808080]" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  className="w-full rounded-lg border border-[#D4D7DD] bg-white py-2.5 pl-10 pr-10 text-sm text-[#333333] transition-colors focus:border-[#F58220] focus:outline-none focus:ring-3 focus:ring-[#F58220]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#808080] hover:text-[#333333]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {useTwoFactor && (
              <div>
                <label htmlFor="login-otp" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#333333]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#F58220]" />
                  Verification Code
                </label>
                <input
                  id="login-otp"
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="w-full rounded-lg border border-[#D4D7DD] bg-white px-3.5 py-2.5 font-mono text-sm tracking-[0.35em] text-[#333333] focus:border-[#F58220] focus:outline-none focus:ring-3 focus:ring-[#F58220]/15"
                />
              </div>
            )}

            <div className="flex items-center justify-between text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-[#595959]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-[#F58220]"
                />
                Keep me signed in
              </label>
            </div>

            {error && (
              <p className="text-xs font-medium text-[#C51E27]" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="delta-gradient-brand delta-gradient-brand-hover flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-white transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F58220]"
            >
              <span>Sign in</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        <div className="text-xs text-[#808080]">
          © {new Date().getFullYear()} Delta Solar Private Limited
        </div>
      </div>

      {/* Right: Architectural Brand Visual */}
      <div className="relative hidden overflow-hidden bg-[#1F1F21] text-white lg:col-span-7 lg:flex lg:flex-col lg:justify-between lg:p-16">
        {/* Crisp Solar Cell Grid */}
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden="true">
          <defs>
            <pattern id="delta-cell-grid" width="72" height="72" patternUnits="userSpaceOnUse">
              <path d="M 72 0 L 0 0 0 72" fill="none" stroke="#FFFFFF" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#delta-cell-grid)" />
        </svg>

        {/* Architectural Delta Triangle Motif */}
        <svg
          viewBox="0 0 600 600"
          className="pointer-events-none absolute -right-20 top-1/2 h-[640px] w-[640px] -translate-y-1/2 opacity-20"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="triOrange" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F58220" />
              <stop offset="100%" stopColor="#C51E27" />
            </linearGradient>
            <linearGradient id="triSilver" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A0A0A0" />
              <stop offset="100%" stopColor="#333333" />
            </linearGradient>
          </defs>
          <polygon points="300,50 530,470 70,470" fill="none" stroke="url(#triOrange)" strokeWidth="2.5" />
          <polygon points="300,130 465,430 135,430" fill="none" stroke="url(#triSilver)" strokeWidth="1.5" />
          <polygon points="300,210 400,390 200,390" fill="none" stroke="#F58220" strokeWidth="1" opacity="0.5" />
        </svg>

        {/* Warm ambient corner glow */}
        <div
          className="pointer-events-none absolute -right-32 -top-32 h-[500px] w-[500px] rounded-full opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(circle, #F58220 0%, #C51E27 55%, transparent 72%)' }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between">
          <div className="h-1 w-16 rounded-full delta-gradient-brand" />
          <span className="text-xs font-medium tracking-wide text-white/50">
            Delta Solar CRM
          </span>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <h2 className="font-display text-4xl font-bold leading-[1.12] tracking-tight text-white xl:text-5xl">
            Come &amp; Glow with Delta.
          </h2>
          <p className="text-base text-white/60">
            Solar sales, installations, service, and finance — unified.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3 text-xs font-medium text-white/50">
          <span>Lahore</span>
          <span aria-hidden="true">·</span>
          <span>Karachi</span>
          <span aria-hidden="true">·</span>
          <span>Islamabad</span>
        </div>
      </div>
    </div>
  );
};
