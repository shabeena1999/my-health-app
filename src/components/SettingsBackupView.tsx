import { ChangeEvent, useRef, useState } from 'react';
import {
  Check,
  Download,
  Languages,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n';
import { AarogyaState, Language } from '../types';

interface SettingsBackupViewProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onDownloadBackup: () => void;
  onRestoreBackup: (rawJson: string) => boolean;
  onClearRecords: () => void;
  onClearReminders: () => void;
  onClearConsultations: () => void;
  onResetAll: () => void;
  stateSummary: Pick<
    AarogyaState,
    'profiles' | 'records' | 'reminders' | 'consultations'
  >;
}

type ClearTarget = 'records' | 'reminders' | 'consultations' | 'all' | null;

export function SettingsBackupView({
  language,
  onChangeLanguage,
  onDownloadBackup,
  onRestoreBackup,
  onClearRecords,
  onClearReminders,
  onClearConsultations,
  onResetAll,
  stateSummary,
}: SettingsBackupViewProps) {
  const t = TRANSLATIONS[language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [restoreStatus, setRestoreStatus] = useState<'idle' | 'success' | 'error'>(
    'idle'
  );
  const [confirmClear, setConfirmClear] = useState<ClearTarget>(null);
  const [clearedBanner, setClearedBanner] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const ok = onRestoreBackup(reader.result);
        setRestoreStatus(ok ? 'success' : 'error');
      } else {
        setRestoreStatus('error');
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const triggerClear = (target: Exclude<ClearTarget, null>, fn: () => void) => {
    if (confirmClear !== target) {
      setConfirmClear(target);
      return;
    }
    fn();
    setConfirmClear(null);
    setClearedBanner(true);
    setTimeout(() => setClearedBanner(false), 2500);
  };

  const languagesList: { code: Language; nativeName: string; englishName: string }[] = [
    { code: 'en', nativeName: 'English', englishName: 'English' },
    { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu' },
    { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          {t.settings.title}
        </h1>
        <p className="text-sm text-slate-600 mt-1">{t.settings.subtitle}</p>
      </div>

      {/* Multiple Languages Section */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Languages className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t.settings.languagesTitle}
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              {t.settings.languagesBody}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {languagesList.map((item) => {
            const active = language === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => onChangeLanguage(item.code)}
                className={`min-h-[60px] p-4 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-900 hover:bg-slate-100'
                }`}
              >
                <div>
                  <div className="text-base font-bold">{item.nativeName}</div>
                  <div
                    className={`text-xs ${
                      active ? 'text-emerald-100' : 'text-slate-500'
                    }`}
                  >
                    {item.englishName}
                  </div>
                </div>
                {active && <Check className="w-5 h-5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Secure Data Backup Section */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t.settings.backupTitle}
            </h2>
            <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">
              {t.settings.backupBody}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 border-y border-slate-100 text-center">
          <div>
            <p className="text-xl font-bold text-slate-900 tabular-nums">
              {stateSummary.profiles.length}
            </p>
            <p className="text-xs text-slate-500">{t.nav.family}</p>
          </div>
          <div>
            <p className="text-xl font-bold text-slate-900 tabular-nums">
              {stateSummary.records.length}
            </p>
            <p className="text-xs text-slate-500">{t.nav.records}</p>
          </div>
          <div>
            <p className="text-xl font-bold text-slate-900 tabular-nums">
              {stateSummary.reminders.length}
            </p>
            <p className="text-xs text-slate-500">{t.nav.reminders}</p>
          </div>
          <div>
            <p className="text-xl font-bold text-slate-900 tabular-nums">
              {stateSummary.consultations.length}
            </p>
            <p className="text-xs text-slate-500">{t.nav.consultation}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onDownloadBackup}
            className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-5 h-5" />
            <span>{t.settings.downloadBackupBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Upload className="w-5 h-5" />
            <span>{t.settings.restoreBackupBtn}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {restoreStatus === 'success' && (
          <p className="text-sm font-semibold text-emerald-700">
            {t.settings.restoreSuccess}
          </p>
        )}
        {restoreStatus === 'error' && (
          <p className="text-sm font-semibold text-rose-600">
            {t.settings.restoreError}
          </p>
        )}
      </section>

      {/* Clear Data Settings Section */}
      <section className="bg-white border border-rose-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Trash2 className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t.settings.clearTitle}
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">{t.settings.clearBody}</p>
          </div>
        </div>

        {clearedBanner && (
          <p className="text-sm font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
            {t.settings.clearedNotice}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => triggerClear('records', onClearRecords)}
            onBlur={() => confirmClear === 'records' && setConfirmClear(null)}
            className={`min-h-[48px] px-4 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              confirmClear === 'records'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 hover:bg-rose-50 text-slate-800 hover:text-rose-700'
            }`}
          >
            {confirmClear === 'records'
              ? t.settings.confirmPrompt
              : t.settings.clearRecordsBtn}
          </button>

          <button
            type="button"
            onClick={() => triggerClear('reminders', onClearReminders)}
            onBlur={() => confirmClear === 'reminders' && setConfirmClear(null)}
            className={`min-h-[48px] px-4 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              confirmClear === 'reminders'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 hover:bg-rose-50 text-slate-800 hover:text-rose-700'
            }`}
          >
            {confirmClear === 'reminders'
              ? t.settings.confirmPrompt
              : t.settings.clearRemindersBtn}
          </button>

          <button
            type="button"
            onClick={() => triggerClear('consultations', onClearConsultations)}
            onBlur={() =>
              confirmClear === 'consultations' && setConfirmClear(null)
            }
            className={`min-h-[48px] px-4 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              confirmClear === 'consultations'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 hover:bg-rose-50 text-slate-800 hover:text-rose-700'
            }`}
          >
            {confirmClear === 'consultations'
              ? t.settings.confirmPrompt
              : t.settings.clearConsultationsBtn}
          </button>

          <button
            type="button"
            onClick={() => triggerClear('all', onResetAll)}
            onBlur={() => confirmClear === 'all' && setConfirmClear(null)}
            className={`min-h-[48px] px-4 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              confirmClear === 'all'
                ? 'bg-rose-700 text-white'
                : 'bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200'
            }`}
          >
            {confirmClear === 'all'
              ? t.settings.confirmPrompt
              : t.settings.resetAllBtn}
          </button>
        </div>
      </section>
    </div>
  );
}
