import { FormEvent, useState } from 'react';
import { Lock } from 'lucide-react';
import { TRANSLATIONS } from '../i18n';
import { Language } from '../types';

interface PinLockCardProps {
  language: Language;
  expectedPin: string;
  onUnlocked: () => void;
  title?: string;
  body?: string;
}

export function PinLockCard({
  language,
  expectedPin,
  onUnlocked,
  title,
  body,
}: PinLockCardProps) {
  const t = TRANSLATIONS[language];
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === expectedPin) {
      setError(false);
      setPinInput('');
      onUnlocked();
    } else {
      setError(true);
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-md mx-auto text-center space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
        <Lock className="w-6 h-6" />
      </div>

      <div className="space-y-1.5">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">
          {title || t.overview.childLockedTitle}
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          {body || t.overview.childLockedBody}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 pt-1">
        <input
          type="password"
          inputMode="numeric"
          maxLength={4}
          value={pinInput}
          onChange={(e) => {
            setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
            if (error) setError(false);
          }}
          placeholder={t.family.pinPlaceholder}
          className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-center text-lg font-mono tracking-widest text-slate-900"
        />

        {error && (
          <p className="text-xs font-semibold text-rose-600">{t.family.pinWrong}</p>
        )}

        <button
          type="submit"
          className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors cursor-pointer"
        >
          {t.actions.unlock}
        </button>
      </form>
    </section>
  );
}
