import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { TRANSLATIONS, pickText } from '../i18n';
import {
  AgeGroup,
  FamilyProfile,
  HealthRecord,
  Language,
  SymptomDuration,
} from '../types';
import { getTodayKey, pad2 } from '../utils/date';
import {
  RED_FLAG_OPTIONS,
  SYMPTOM_OPTIONS,
  evaluateSymptomGuidance,
} from '../utils/healthRules';

interface SymptomCheckerViewProps {
  language: Language;
  activeProfile: FamilyProfile;
  onSaveObservation: (record: Omit<HealthRecord, 'id' | 'createdAt'>) => void;
}

export function SymptomCheckerView({
  language,
  activeProfile,
  onSaveObservation,
}: SymptomCheckerViewProps) {
  const t = TRANSLATIONS[language];
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(activeProfile.ageGroup);
  const [duration, setDuration] = useState<SymptomDuration>('today');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [selectedRedFlags, setSelectedRedFlags] = useState<string[]>([]);
  const [showGuidance, setShowGuidance] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const toggleSymptom = (id: string) => {
    setSavedToast(false);
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleRedFlag = (id: string) => {
    setSavedToast(false);
    setSelectedRedFlags((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleReset = () => {
    setSelectedSymptoms([]);
    setSelectedRedFlags([]);
    setDuration('today');
    setShowGuidance(false);
    setSavedToast(false);
  };

  const hasAnySelection =
    selectedSymptoms.length > 0 || selectedRedFlags.length > 0;

  const guidance = evaluateSymptomGuidance(
    ageGroup,
    selectedSymptoms,
    selectedRedFlags,
    duration
  );

  const handleSaveToRecords = () => {
    const now = new Date();
    const timeStr = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    const symptomLabels = selectedSymptoms
      .map((id) => {
        const opt = SYMPTOM_OPTIONS.find((s) => s.id === id);
        return opt ? pickText(language, opt.en, opt.te, opt.hi) : id;
      })
      .join(', ');
    const flagLabels = selectedRedFlags
      .map((id) => {
        const opt = RED_FLAG_OPTIONS.find((r) => r.id === id);
        return opt ? pickText(language, opt.en, opt.te, opt.hi) : id;
      })
      .join(', ');

    const noteParts = [
      `${t.symptoms.resultTitle}: ${t.symptoms.levels[guidance.level]}`,
      symptomLabels ? `${t.nav.symptoms}: ${symptomLabels}` : '',
      flagLabels ? `${t.nav.alerts}: ${flagLabels}` : '',
    ].filter(Boolean);

    onSaveObservation({
      profileId: activeProfile.id,
      date: getTodayKey(),
      time: timeStr,
      feeling:
        selectedRedFlags.length > 0 || selectedSymptoms.length >= 2
          ? 'unwell'
          : 'tired',
      notes: noteParts.join(' | '),
    });
    setSavedToast(true);
  };

  const safeSteps =
    language === 'te'
      ? guidance.safeStepsTe
      : language === 'hi'
      ? guidance.safeStepsHi
      : guidance.safeStepsEn;

  const seeDoctorWhen =
    language === 'te'
      ? guidance.seeDoctorWhenTe
      : language === 'hi'
      ? guidance.seeDoctorWhenHi
      : guidance.seeDoctorWhenEn;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          {t.symptoms.title}
        </h1>
        <p className="text-sm text-slate-600 mt-1">{t.symptoms.subtitle}</p>
      </div>

      {/* Explicit Non-Diagnostic Disclaimer */}
      <section className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <h2 className="text-sm font-bold text-amber-950">
            {t.symptoms.disclaimerTitle}
          </h2>
          <p className="text-xs sm:text-sm text-amber-900 mt-0.5 leading-relaxed">
            {t.symptoms.disclaimerBody}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Age Group */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              {t.symptoms.step1}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(['child', 'adult', 'elderly'] as const).map((group) => (
                <button
                  key={group}
                  type="button"
                  onClick={() => {
                    setAgeGroup(group);
                    setSavedToast(false);
                  }}
                  className={`min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    ageGroup === group
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  {t.ageGroups[group]}
                </button>
              ))}
            </div>
          </section>

          {/* Step 2: Duration */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              {t.symptoms.step2}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(['today', '2to3days', '4plusdays'] as const).map((dur) => (
                <button
                  key={dur}
                  type="button"
                  onClick={() => setDuration(dur)}
                  className={`min-h-[46px] px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    duration === dur
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  {t.symptoms.durations[dur]}
                </button>
              ))}
            </div>
          </section>

          {/* Step 3: Symptoms */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              {t.symptoms.step3}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SYMPTOM_OPTIONS.map((opt) => {
                const selected = selectedSymptoms.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleSymptom(opt.id)}
                    className={`min-h-[48px] px-4 py-2.5 rounded-xl text-left text-sm font-medium border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {pickText(language, opt.en, opt.te, opt.hi)}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 4: Red Flags */}
          <section className="bg-white border border-rose-200 rounded-2xl p-5 space-y-3">
            <div>
              <h2 className="text-base font-bold text-rose-900">
                {t.symptoms.step4}
              </h2>
              <p className="text-xs text-rose-700 mt-0.5">
                {t.symptoms.redFlagsHint}
              </p>
            </div>
            <div className="space-y-2">
              {RED_FLAG_OPTIONS.map((flag) => {
                const selected = selectedRedFlags.includes(flag.id);
                return (
                  <button
                    key={flag.id}
                    type="button"
                    onClick={() => toggleRedFlag(flag.id)}
                    className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl text-left text-sm font-medium border flex items-center gap-3 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-rose-600 border-rose-600 text-white font-semibold'
                        : 'bg-rose-50/50 border-rose-200 text-slate-900 hover:bg-rose-50'
                    }`}
                  >
                    <AlertTriangle
                      className={`w-4 h-4 shrink-0 ${
                        selected ? 'text-white' : 'text-rose-600'
                      }`}
                    />
                    <span>{pickText(language, flag.en, flag.te, flag.hi)}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={!hasAnySelection}
              onClick={() => setShowGuidance(true)}
              className="flex-1 min-h-[50px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Stethoscope className="w-5 h-5" />
              <span>{t.symptoms.checkGuidanceBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="min-h-[50px] px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.symptoms.clearSelections}</span>
            </button>
          </div>
        </div>

        {/* Right Guidance Panel */}
        <aside className="lg:col-span-5">
          {!hasAnySelection || (!showGuidance && selectedRedFlags.length === 0) ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-3">
              <Stethoscope className="w-8 h-8 text-emerald-700 mx-auto" />
              <h3 className="text-base font-bold text-slate-900">
                {t.symptoms.resultTitle}
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                {t.symptoms.selectPrompt}
              </p>
            </div>
          ) : (
            <section
              className={`border rounded-2xl p-5 sm:p-6 space-y-5 ${
                guidance.level === 'urgent_care'
                  ? 'bg-rose-50 border-rose-300'
                  : guidance.level === 'consult_doctor'
                  ? 'bg-amber-50 border-amber-300'
                  : 'bg-white border-emerald-200'
              }`}
            >
              <div className="flex items-start gap-3">
                {guidance.level === 'urgent_care' ? (
                  <AlertTriangle className="w-6 h-6 text-rose-700 shrink-0 mt-0.5" />
                ) : guidance.level === 'consult_doctor' ? (
                  <Stethoscope className="w-6 h-6 text-amber-800 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                )}
                <div>
                  <p
                    className={`text-xs font-bold ${
                      guidance.level === 'urgent_care'
                        ? 'text-rose-700'
                        : guidance.level === 'consult_doctor'
                        ? 'text-amber-800'
                        : 'text-emerald-700'
                    }`}
                  >
                    {t.symptoms.levels[guidance.level]} · {t.ageGroupsShort[ageGroup]}
                  </p>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                    {pickText(
                      language,
                      guidance.headlineEn,
                      guidance.headlineTe,
                      guidance.headlineHi
                    )}
                  </h3>
                </div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">
                {pickText(
                  language,
                  guidance.summaryEn,
                  guidance.summaryTe,
                  guidance.summaryHi
                )}
              </p>

              <div className="space-y-2 pt-2 border-t border-slate-900/10">
                <h4 className="text-sm font-bold text-slate-900">
                  {t.symptoms.safeStepsTitle}
                </h4>
                <ul className="space-y-2">
                  {safeSteps.map((step, idx) => (
                    <li
                      key={idx}
                      className="text-sm text-slate-800 flex items-start gap-2 leading-relaxed"
                    >
                      <span className="font-bold text-emerald-700 tabular-nums shrink-0">
                        {idx + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-900/10">
                <h4 className="text-sm font-bold text-slate-900">
                  {t.symptoms.seeDoctorTitle}
                </h4>
                <ul className="space-y-1.5">
                  {seeDoctorWhen.map((item, idx) => (
                    <li
                      key={idx}
                      className="text-sm text-slate-700 leading-relaxed"
                    >
                      • {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSaveToRecords}
                  disabled={savedToast}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-emerald-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {savedToast ? t.symptoms.savedNotice : t.symptoms.saveToRecordsBtn}
                </button>
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
