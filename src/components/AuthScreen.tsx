import { FormEvent, useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { TRANSLATIONS } from '../i18n';
import { AarogyaState, AuthUser, Language } from '../types';

interface AuthScreenProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onAuthenticated: (payload: {
    token: string;
    user: AuthUser;
    data: Partial<AarogyaState>;
  }) => void;
}

export function AarogyaLogo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const boxClass = size === 'sm' ? 'w-10 h-10 rounded-xl' : 'w-14 h-14 rounded-2xl';
  const svgClass = size === 'sm' ? 'w-6 h-6 text-white' : 'w-9 h-9 text-white';
  return (
    <div
      className={`${boxClass} bg-emerald-600 flex items-center justify-center shadow-sm shrink-0`}
    >
      <svg
        viewBox="0 0 36 36"
        className={svgClass}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M18 3.5L6.5 8.2v8.6c0 7.5 4.9 14.3 11.5 16.2 6.6-1.9 11.5-8.7 11.5-16.2V8.2L18 3.5z"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M18 11.5v11M12.5 17h11"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function AuthScreen({
  language,
  onChangeLanguage,
  onAuthenticated,
}: AuthScreenProps) {
  const t = TRANSLATIONS[language];
  const [mode, setMode] = useState<'register' | 'login'>('register');

  // Registration & Login fields
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [age, setAge] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode: 'register' | 'login') => {
    setMode(nextMode);
    setErrorMessage('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const digits = mobileNumber.replace(/[^\d]/g, '');
    const numericAge = Number(age);

    if (digits.length < 10 || digits.length > 15) {
      setErrorMessage(t.auth.errInvalidMobile);
      return;
    }
    if (!Number.isInteger(numericAge) || numericAge < 1 || numericAge > 120) {
      setErrorMessage(t.auth.errInvalidAge);
      return;
    }
    if (password.length < 8) {
      setErrorMessage(t.auth.errPasswordLength);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage(t.auth.errPasswordMismatch);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('https://aarogya-mitra-server.onrender.com/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          mobileNumber: digits,
          age: numericAge,
          password,
          confirmPassword,
          language,
        }),
      });
      const result = (await response.json()) as {
        token?: string;
        user?: AuthUser;
        data?: Partial<AarogyaState>;
        error?: string;
      };
      if (!response.ok || !result.token || !result.user) {
        setErrorMessage(result.error || 'Registration failed. Please try again.');
        return;
      }
      onAuthenticated({
        token: result.token,
        user: result.user,
        data: result.data || {},
      });
    } catch {
      setErrorMessage('Unable to connect to the server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const digits = mobileNumber.replace(/[^\d]/g, '');
    if (digits.length < 10) {
      setErrorMessage(t.auth.errInvalidMobile);
      return;
    }
    if (!password) {
      setErrorMessage(t.auth.errPasswordLength);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('https://aarogya-mitra-server.onrender.com/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mobileNumber: digits,
          password,
        }),
      });
      const result = (await response.json()) as {
        token?: string;
        user?: AuthUser;
        data?: Partial<AarogyaState>;
        error?: string;
      };
      if (!response.ok || !result.token || !result.user) {
        setErrorMessage(result.error || 'Invalid mobile number or password.');
        return;
      }
      onAuthenticated({
        token: result.token,
        user: result.user,
        data: result.data || {},
      });
    } catch {
      setErrorMessage('Unable to connect to the server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-4 sm:p-8">
      {/* Top Language Bar */}
      <div className="w-full max-w-md mx-auto flex justify-end pb-4">
        <div className="grid grid-cols-3 gap-1 p-1 bg-white border border-slate-200 rounded-xl">
          {(
            [
              { code: 'en', label: 'English' },
              { code: 'te', label: 'తెలుగు' },
              { code: 'hi', label: 'हिन्दी' },
            ] as const
          ).map((langOpt) => (
            <button
              key={langOpt.code}
              type="button"
              onClick={() => onChangeLanguage(langOpt.code)}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                language === langOpt.code
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {langOpt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Auth Card */}
      <main className="w-full max-w-md mx-auto bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
        {/* 1. App Name & Logo */}
        <div className="flex items-center gap-4">
          <AarogyaLogo />
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-emerald-800 font-display leading-tight">
              {t.appName}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {t.appSubtitle}
            </p>
          </div>
        </div>

        <div className="space-y-1 pt-2 border-t border-slate-100">
          {/* 2. Create New Account / Existing User Login */}
          <h2 className="text-xl font-bold text-slate-900">
            {mode === 'register' ? t.auth.createAccountTitle : t.auth.loginTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {t.auth.subtitle}
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-800"
          >
            {errorMessage}
          </div>
        )}

        {mode === 'register' ? (
          <form onSubmit={handleRegister} className="space-y-4">
            {/* 3. Full Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="reg-fullname"
                className="block text-sm font-semibold text-slate-700"
              >
                {t.auth.fullNameLabel}
              </label>
              <input
                id="reg-fullname"
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t.auth.fullNamePlaceholder}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
              />
            </div>

            {/* 4. Mobile Number & 5. Age */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1.5">
                <label
                  htmlFor="reg-mobile"
                  className="block text-sm font-semibold text-slate-700"
                >
                  {t.auth.mobileLabel}
                </label>
                <input
                  id="reg-mobile"
                  type="tel"
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder={t.auth.mobilePlaceholder}
                  className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base tabular-nums text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reg-age"
                  className="block text-sm font-semibold text-slate-700"
                >
                  {t.auth.ageLabel}
                </label>
                <input
                  id="reg-age"
                  type="number"
                  required
                  min="1"
                  max="120"
                  inputMode="numeric"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder={t.auth.agePlaceholder}
                  className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base tabular-nums text-slate-900"
                />
              </div>
            </div>

            {/* 6. Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="reg-password"
                className="block text-sm font-semibold text-slate-700"
              >
                {t.auth.passwordLabel}
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.passwordPlaceholder}
                  className="w-full min-h-[48px] pl-4 pr-12 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* 7. Confirm Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="reg-confirm-password"
                className="block text-sm font-semibold text-slate-700"
              >
                {t.auth.confirmPasswordLabel}
              </label>
              <div className="relative">
                <input
                  id="reg-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t.auth.confirmPasswordPlaceholder}
                  className="w-full min-h-[48px] pl-4 pr-12 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label="Toggle confirm password visibility"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* 8. Sign Up Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[50px] rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold text-base transition-colors cursor-pointer"
            >
              {submitting ? t.auth.signingUp : t.auth.signUpBtn}
            </button>

            {/* 9. Existing User Login Button */}
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="w-full min-h-[48px] rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-semibold text-sm transition-colors cursor-pointer"
            >
              {t.auth.existingUserBtn}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="login-mobile"
                className="block text-sm font-semibold text-slate-700"
              >
                {t.auth.mobileLabel}
              </label>
              <input
                id="login-mobile"
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder={t.auth.mobilePlaceholder}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base tabular-nums text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-sm font-semibold text-slate-700"
              >
                {t.auth.passwordLabel}
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.passwordPlaceholder}
                  className="w-full min-h-[48px] pl-4 pr-12 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[50px] rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold text-base transition-colors cursor-pointer"
            >
              {submitting ? t.auth.loggingIn : t.auth.loginSubmitBtn}
            </button>

            <button
              type="button"
              onClick={() => switchMode('register')}
              className="w-full min-h-[48px] rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-semibold text-sm transition-colors cursor-pointer"
            >
              {t.auth.newUserBtn}
            </button>
          </form>
        )}

        {/* Privacy & Safety Guarantee */}
        <div className="pt-4 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-500 leading-relaxed">
          <Lock className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <span>{t.auth.privacyNote}</span>
        </div>
      </main>

      <footer className="w-full max-w-md mx-auto pt-4 text-center flex items-center justify-center gap-1.5 text-xs text-slate-400">
        <ShieldCheck className="w-4 h-4 text-emerald-600" />
        <span>{t.safetyBanner}</span>
      </footer>
    </div>
  );
}
