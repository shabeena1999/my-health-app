import { FormEvent, useState } from 'react';
import { Check, Pause, Pencil, Pill, Play, Plus, Trash2, X } from 'lucide-react';
import { TRANSLATIONS } from '../i18n';
import {
  FamilyProfile,
  HealthReminder,
  Language,
  ReminderCategory,
} from '../types';
import { formatTimeDisplay, getTodayKey } from '../utils/date';

interface RemindersViewProps {
  language: Language;
  activeProfile: FamilyProfile;
  reminders: HealthReminder[];
  onAddReminder: (
    data: Omit<HealthReminder, 'id' | 'createdAt' | 'completedDates' | 'active'>
  ) => void;
  onUpdateReminder: (id: string, data: Partial<HealthReminder>) => void;
  onToggleReminderToday: (id: string) => void;
  onDeleteReminder: (id: string) => void;
}

const REMINDER_CATEGORIES: ReminderCategory[] = [
  'medicine',
  'hydration',
  'movement',
  'checkup',
  'sleep',
];

export function RemindersView({
  language,
  activeProfile,
  reminders,
  onAddReminder,
  onUpdateReminder,
  onToggleReminderToday,
  onDeleteReminder,
}: RemindersViewProps) {
  const t = TRANSLATIONS[language];
  const todayKey = getTodayKey();

  const [showForm, setShowForm] = useState(false);
  const [editingReminder, setEditingReminder] = useState<HealthReminder | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [dosageNote, setDosageNote] = useState('');
  const [category, setCategory] = useState<ReminderCategory>('medicine');
  const [time, setTime] = useState('09:00');

  const openAddForm = () => {
    setEditingReminder(null);
    setTitle('');
    setDosageNote('');
    setCategory('medicine');
    setTime('09:00');
    setShowForm(true);
  };

  const openEditForm = (rem: HealthReminder) => {
    setEditingReminder(rem);
    setTitle(rem.title);
    setDosageNote(rem.dosageNote || '');
    setCategory(rem.category);
    setTime(rem.time);
    setShowForm(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    if (editingReminder) {
      onUpdateReminder(editingReminder.id, {
        title: trimmed,
        dosageNote: dosageNote.trim() || undefined,
        category,
        time,
      });
    } else {
      onAddReminder({
        profileId: activeProfile.id,
        title: trimmed,
        dosageNote: dosageNote.trim() || undefined,
        category,
        time,
      });
    }
    setShowForm(false);
    setEditingReminder(null);
  };

  const profileReminders = reminders
    .filter((r) => r.profileId === activeProfile.id)
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t.reminders.title}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {activeProfile.name} · {t.reminders.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>{t.reminders.addReminder}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              {editingReminder ? t.reminders.editReminder : t.reminders.addReminder}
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
                {t.reminders.fieldTitle}
              </label>
              <input
                type="text"
                required
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.reminders.fieldTitlePlaceholder}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.reminders.fieldDosage}
              </label>
              <input
                type="text"
                value={dosageNote}
                onChange={(e) => setDosageNote(e.target.value)}
                placeholder={t.reminders.fieldDosagePlaceholder}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.reminders.fieldCategory}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ReminderCategory)}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
              >
                {REMINDER_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {t.reminderCategories[c]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.reminders.fieldTime}
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
              />
            </div>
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
              {editingReminder ? t.actions.saveChanges : t.actions.save}
            </button>
          </div>
        </form>
      )}

      {profileReminders.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-2xl py-12 px-6 text-center space-y-3">
          <Pill className="w-8 h-8 text-emerald-700 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">
            {t.reminders.emptyTitle}
          </h3>
          <p className="text-sm text-slate-500">{t.reminders.emptySubtitle}</p>
          <button
            type="button"
            onClick={openAddForm}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
          >
            {t.reminders.addReminder}
          </button>
        </section>
      ) : (
        <section className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {profileReminders.map((rem) => {
            const doneToday = rem.completedDates.includes(todayKey);
            return (
              <div
                key={rem.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onToggleReminderToday(rem.id)}
                    aria-label={t.reminders.markDoneToday}
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border transition-colors mt-0.5 cursor-pointer ${
                      doneToday
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-300 text-transparent hover:border-emerald-600'
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-base font-semibold leading-snug ${
                        doneToday
                          ? 'line-through text-slate-400'
                          : rem.active
                          ? 'text-slate-900'
                          : 'text-slate-500'
                      }`}
                    >
                      {rem.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {t.reminderCategories[rem.category]}
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums font-medium">
                        {formatTimeDisplay(rem.time)}
                      </span>
                      {rem.dosageNote && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>{rem.dosageNote}</span>
                        </>
                      )}
                      <span aria-hidden="true"> · </span>
                      <span
                        className={
                          rem.active
                            ? 'text-emerald-700 font-medium'
                            : 'text-slate-400'
                        }
                      >
                        {rem.active ? t.reminders.activeLabel : t.reminders.pausedLabel}
                      </span>
                      {doneToday && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="text-emerald-700 font-semibold">
                            {t.reminders.doneToday}
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateReminder(rem.id, { active: !rem.active })
                    }
                    className="min-h-[44px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {rem.active ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>{t.reminders.pauseBtn}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>{t.reminders.resumeBtn}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditForm(rem)}
                    aria-label={t.actions.edit}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>

                  {confirmDeleteId === rem.id ? (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteReminder(rem.id);
                        setConfirmDeleteId(null);
                      }}
                      className="min-h-[44px] px-3 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      {t.actions.delete}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(rem.id)}
                      aria-label={t.actions.delete}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
