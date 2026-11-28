import { FormEvent, useState } from 'react';
import {
  Check,
  Copy,
  Plus,
  Stethoscope,
  Trash2,
  X,
} from 'lucide-react';
import { TRANSLATIONS, formatShortDate } from '../i18n';
import {
  ConsultationNote,
  ConsultationSpecialty,
  FamilyProfile,
  HealthRecord,
  Language,
} from '../types';
import { formatTimeDisplay, getTodayKey } from '../utils/date';

interface ConsultationViewProps {
  language: Language;
  activeProfile: FamilyProfile;
  records: HealthRecord[];
  consultations: ConsultationNote[];
  onAddConsultation: (
    data: Omit<ConsultationNote, 'id' | 'createdAt' | 'status'>
  ) => void;
  onToggleConsultationStatus: (id: string) => void;
  onDeleteConsultation: (id: string) => void;
}

const SPECIALTIES: ConsultationSpecialty[] = [
  'general',
  'pediatrics',
  'geriatrics',
  'cardiology',
  'nutrition',
];

export function ConsultationView({
  language,
  activeProfile,
  records,
  consultations,
  onAddConsultation,
  onToggleConsultationStatus,
  onDeleteConsultation,
}: ConsultationViewProps) {
  const t = TRANSLATIONS[language];
  const [showForm, setShowForm] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const defaultSpecialty: ConsultationSpecialty =
    activeProfile.ageGroup === 'child'
      ? 'pediatrics'
      : activeProfile.ageGroup === 'elderly'
      ? 'geriatrics'
      : 'general';

  const [specialty, setSpecialty] = useState<ConsultationSpecialty>(defaultSpecialty);
  const [doctorName, setDoctorName] = useState(activeProfile.doctorContact || '');
  const [preferredDate, setPreferredDate] = useState(getTodayKey());
  const [preferredTime, setPreferredTime] = useState('10:30');
  const [questions, setQuestions] = useState('');

  const latestRecords = records
    .filter((r) => r.profileId === activeProfile.id)
    .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time))
    .slice(0, 3);

  const profileConsults = consultations
    .filter((c) => c.profileId === activeProfile.id)
    .sort((a, b) => b.preferredDate.localeCompare(a.preferredDate));

  const buildVisitSummary = () => {
    const lines = [
      `${activeProfile.name} (${activeProfile.age} yrs, ${t.ageGroupsShort[activeProfile.ageGroup]})`,
      activeProfile.bloodGroup ? `Blood Group: ${activeProfile.bloodGroup}` : '',
      activeProfile.allergies ? `Allergies / Notes: ${activeProfile.allergies}` : '',
      ...latestRecords.map((r) => {
        const vitals = [
          typeof r.temperatureF === 'number' ? `Temp ${r.temperatureF}°F` : '',
          typeof r.bpSystolic === 'number' && typeof r.bpDiastolic === 'number'
            ? `BP ${r.bpSystolic}/${r.bpDiastolic}`
            : '',
          typeof r.bloodSugar === 'number' ? `Sugar ${r.bloodSugar}` : '',
        ]
          .filter(Boolean)
          .join(', ');
        return `• ${r.date}: ${t.feelings[r.feeling]}${vitals ? ` (${vitals})` : ''}${
          r.notes ? ` — ${r.notes}` : ''
        }`;
      }),
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildVisitSummary());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be blocked in some contexts; ignore gracefully
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedDoc = doctorName.trim() || t.specialties[specialty];
    const trimmedQuestions = questions.trim();
    if (!trimmedQuestions && !trimmedDoc) return;

    onAddConsultation({
      profileId: activeProfile.id,
      specialty,
      doctorName: trimmedDoc,
      preferredDate,
      preferredTime,
      questionsForDoctor: trimmedQuestions,
    });
    setQuestions('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t.consultation.title}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {activeProfile.name} · {t.consultation.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSpecialty(defaultSpecialty);
            setDoctorName(activeProfile.doctorContact || '');
            setShowForm(true);
          }}
          className="min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>{t.consultation.bookTitle}</span>
        </button>
      </div>

      {/* Doctor Visit Summary Card */}
      <section className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-emerald-950">
              {t.consultation.summaryTitle}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-800 mt-0.5">
              {t.consultation.summarySubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopySummary}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? t.consultation.copied : t.consultation.copySummary}</span>
          </button>
        </div>

        <pre className="text-xs sm:text-sm text-slate-800 bg-white border border-emerald-200 rounded-xl p-4 whitespace-pre-wrap font-sans leading-relaxed">
          {buildVisitSummary()}
        </pre>
      </section>

      {/* Consultation Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              {t.consultation.bookTitle}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label={t.actions.close}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.consultation.fieldSpecialty}
              </label>
              <select
                value={specialty}
                onChange={(e) =>
                  setSpecialty(e.target.value as ConsultationSpecialty)
                }
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
              >
                {SPECIALTIES.map((s) => (
                  <option key={s} value={s}>
                    {t.specialties[s]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.consultation.fieldDoctorName}
              </label>
              <input
                type="text"
                required
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                placeholder={t.consultation.fieldDoctorPlaceholder}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.consultation.fieldDate}
              </label>
              <input
                type="date"
                required
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.consultation.fieldTime}
              </label>
              <input
                type="time"
                required
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-700">
              {t.consultation.fieldQuestions}
            </label>
            <textarea
              rows={3}
              required
              value={questions}
              onChange={(e) => setQuestions(e.target.value)}
              placeholder={t.consultation.fieldQuestionsPlaceholder}
              className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
            />
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm cursor-pointer"
            >
              {t.actions.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[48px] px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm cursor-pointer"
            >
              {t.consultation.saveConsultBtn}
            </button>
          </div>
        </form>
      )}

      {/* Saved Consultations */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Stethoscope className="w-5 h-5 text-emerald-700 shrink-0" />
          <h2 className="text-lg font-bold text-slate-900">
            {t.consultation.savedConsultsTitle}
          </h2>
        </div>

        {profileConsults.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            {t.consultation.emptyConsults}
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {profileConsults.map((item) => (
              <li
                key={item.id}
                className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-emerald-700">
                      {t.specialties[item.specialty]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatShortDate(item.preferredDate, language)} ·{' '}
                      {formatTimeDisplay(item.preferredTime)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        item.status === 'completed'
                          ? 'text-emerald-700 font-semibold'
                          : 'text-amber-700 font-semibold'
                      }
                    >
                      {item.status === 'completed'
                        ? t.consultation.completedBadge
                        : t.consultation.plannedBadge}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {item.doctorName}
                  </h3>
                  {item.questionsForDoctor && (
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {item.questionsForDoctor}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => onToggleConsultationStatus(item.id)}
                    className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                      item.status === 'completed'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    <span>{t.consultation.markCompleted}</span>
                  </button>

                  {confirmDeleteId === item.id ? (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteConsultation(item.id);
                        setConfirmDeleteId(null);
                      }}
                      className="min-h-[44px] px-3 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      {t.actions.delete}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label={t.actions.delete}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
