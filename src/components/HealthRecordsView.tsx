import { FormEvent, useState } from 'react';
import {
  AlertTriangle,
  Lock,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { TRANSLATIONS, formatShortDate, pickText } from '../i18n';
import {
  FamilyProfile,
  FeelingLevel,
  HealthRecord,
  Language,
  ParentalControls,
} from '../types';
import { formatTimeDisplay, getTodayKey, pad2 } from '../utils/date';
import { PinLockCard } from './PinLockCard';

interface HealthRecordsViewProps {
  language: Language;
  activeProfile: FamilyProfile;
  records: HealthRecord[];
  parentalControls: ParentalControls;
  parentUnlocked: boolean;
  onUnlockParent: () => void;
  onLockParent: () => void;
  onAddRecord: (data: Omit<HealthRecord, 'id' | 'createdAt'>) => void;
  onUpdateRecord: (id: string, data: Partial<HealthRecord>) => void;
  onDeleteRecord: (id: string) => void;
}

const FEELINGS: FeelingLevel[] = ['good', 'tired', 'unwell'];

export function HealthRecordsView({
  language,
  activeProfile,
  records,
  parentalControls,
  parentUnlocked,
  onUnlockParent,
  onLockParent,
  onAddRecord,
  onUpdateRecord,
  onDeleteRecord,
}: HealthRecordsViewProps) {
  const t = TRANSLATIONS[language];
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState<HealthRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [requirePinPrompt, setRequirePinPrompt] = useState(false);

  const [date, setDate] = useState(getTodayKey());
  const [time, setTime] = useState('08:30');
  const [feeling, setFeeling] = useState<FeelingLevel>('good');
  const [temperatureF, setTemperatureF] = useState('');
  const [bpSystolic, setBpSystolic] = useState('');
  const [bpDiastolic, setBpDiastolic] = useState('');
  const [bloodSugar, setBloodSugar] = useState('');
  const [waterGlasses, setWaterGlasses] = useState('');
  const [sleepHours, setSleepHours] = useState('');
  const [notes, setNotes] = useState('');

  const isChildProfile = activeProfile.ageGroup === 'child';
  const isChildProtected = isChildProfile && activeProfile.isChildProtected;

  const isViewLocked =
    parentalControls.enabled &&
    parentalControls.lockChildRecords &&
    isChildProtected &&
    !parentUnlocked;

  const isModifyLocked =
    parentalControls.enabled &&
    parentalControls.requirePinToModify &&
    isChildProtected &&
    !parentUnlocked;

  const hideAdultVitals =
    parentalControls.enabled &&
    parentalControls.hideSensitiveDetailsForChild &&
    isChildProfile;

  const openAddForm = () => {
    if (isModifyLocked) {
      setRequirePinPrompt(true);
      return;
    }
    const now = new Date();
    setEditingRecord(null);
    setDate(getTodayKey());
    setTime(`${pad2(now.getHours())}:${pad2(now.getMinutes())}`);
    setFeeling('good');
    setTemperatureF('');
    setBpSystolic('');
    setBpDiastolic('');
    setBloodSugar('');
    setWaterGlasses('');
    setSleepHours('');
    setNotes('');
    setShowForm(true);
  };

  const openEditForm = (rec: HealthRecord) => {
    if (isModifyLocked) {
      setRequirePinPrompt(true);
      return;
    }
    setEditingRecord(rec);
    setDate(rec.date);
    setTime(rec.time);
    setFeeling(rec.feeling);
    setTemperatureF(rec.temperatureF !== undefined ? String(rec.temperatureF) : '');
    setBpSystolic(rec.bpSystolic !== undefined ? String(rec.bpSystolic) : '');
    setBpDiastolic(rec.bpDiastolic !== undefined ? String(rec.bpDiastolic) : '');
    setBloodSugar(rec.bloodSugar !== undefined ? String(rec.bloodSugar) : '');
    setWaterGlasses(rec.waterGlasses !== undefined ? String(rec.waterGlasses) : '');
    setSleepHours(rec.sleepHours !== undefined ? String(rec.sleepHours) : '');
    setNotes(rec.notes);
    setShowForm(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload: Omit<HealthRecord, 'id' | 'createdAt'> = {
      profileId: activeProfile.id,
      date,
      time,
      feeling,
      temperatureF: temperatureF ? Number(temperatureF) : undefined,
      bpSystolic: !hideAdultVitals && bpSystolic ? Number(bpSystolic) : undefined,
      bpDiastolic: !hideAdultVitals && bpDiastolic ? Number(bpDiastolic) : undefined,
      bloodSugar: !hideAdultVitals && bloodSugar ? Number(bloodSugar) : undefined,
      waterGlasses: waterGlasses ? Number(waterGlasses) : undefined,
      sleepHours: sleepHours ? Number(sleepHours) : undefined,
      notes: notes.trim(),
    };

    if (editingRecord) {
      onUpdateRecord(editingRecord.id, payload);
    } else {
      onAddRecord(payload);
    }
    setShowForm(false);
    setEditingRecord(null);
  };

  const profileRecords = records
    .filter((r) => r.profileId === activeProfile.id)
    .filter((r) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return r.notes.toLowerCase().includes(q) || r.date.includes(q);
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));

  if (isViewLocked) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t.records.title}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {activeProfile.name} · {t.ageGroups[activeProfile.ageGroup]}
          </p>
        </div>
        <PinLockCard
          language={language}
          expectedPin={parentalControls.pin}
          onUnlocked={onUnlockParent}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t.records.title}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {activeProfile.name} · {t.ageGroups[activeProfile.ageGroup]}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {parentalControls.enabled && isChildProtected && parentUnlocked && (
            <button
              type="button"
              onClick={onLockParent}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>{t.actions.lockNow}</span>
            </button>
          )}
          <button
            type="button"
            onClick={openAddForm}
            className="min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>{t.records.addRecord}</span>
          </button>
        </div>
      </div>

      {requirePinPrompt && (
        <PinLockCard
          language={language}
          expectedPin={parentalControls.pin}
          onUnlocked={() => {
            onUnlockParent();
            setRequirePinPrompt(false);
          }}
        />
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              {editingRecord ? t.records.editRecord : t.records.addRecord}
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
                {t.records.fieldDate}
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.records.fieldTime}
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

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-700">
              {t.records.fieldFeeling}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {FEELINGS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFeeling(item)}
                  className={`min-h-[46px] px-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    feeling === item
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  {t.feelings[item]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.records.fieldTemp}
              </label>
              <input
                type="number"
                step="0.1"
                min="94"
                max="108"
                value={temperatureF}
                onChange={(e) => setTemperatureF(e.target.value)}
                placeholder="98.6"
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base tabular-nums text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.records.fieldWater}
              </label>
              <input
                type="number"
                min="0"
                max="30"
                value={waterGlasses}
                onChange={(e) => setWaterGlasses(e.target.value)}
                placeholder="6"
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base tabular-nums text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.records.fieldSleep}
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="24"
                value={sleepHours}
                onChange={(e) => setSleepHours(e.target.value)}
                placeholder="8"
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base tabular-nums text-slate-900"
              />
            </div>
          </div>

          {hideAdultVitals ? (
            <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-3 border border-slate-200">
              {t.records.childHiddenVitals}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-700">
                  {t.records.fieldBpSys}
                </label>
                <input
                  type="number"
                  min="50"
                  max="250"
                  value={bpSystolic}
                  onChange={(e) => setBpSystolic(e.target.value)}
                  placeholder="120"
                  className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base tabular-nums text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-700">
                  {t.records.fieldBpDia}
                </label>
                <input
                  type="number"
                  min="30"
                  max="160"
                  value={bpDiastolic}
                  onChange={(e) => setBpDiastolic(e.target.value)}
                  placeholder="80"
                  className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base tabular-nums text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-700">
                  {t.records.fieldSugar}
                </label>
                <input
                  type="number"
                  min="20"
                  max="600"
                  value={bloodSugar}
                  onChange={(e) => setBloodSugar(e.target.value)}
                  placeholder="100"
                  className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base tabular-nums text-slate-900"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-700">
              {t.records.fieldNotes}
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.records.fieldNotesPlaceholder}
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
              {editingRecord ? t.actions.saveChanges : t.actions.save}
            </button>
          </div>
        </form>
      )}

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.records.searchPlaceholder}
          className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-slate-200 bg-white focus:border-emerald-600 focus:outline-none text-sm text-slate-900"
        />
      </div>

      {profileRecords.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-2xl py-12 px-6 text-center space-y-3">
          <h3 className="text-base font-bold text-slate-900">
            {t.records.emptyTitle}
          </h3>
          <p className="text-sm text-slate-500">{t.records.emptySubtitle}</p>
          <button
            type="button"
            onClick={openAddForm}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
          >
            {t.records.addRecord}
          </button>
        </section>
      ) : (
        <div className="space-y-4">
          {profileRecords.map((rec) => {
            const hasCautionReading =
              (typeof rec.temperatureF === 'number' && rec.temperatureF >= 100.4) ||
              (typeof rec.bpSystolic === 'number' &&
                (rec.bpSystolic >= 140 || rec.bpSystolic < 90)) ||
              (typeof rec.bloodSugar === 'number' &&
                (rec.bloodSugar >= 220 || rec.bloodSugar < 70));

            return (
              <article
                key={rec.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-bold text-slate-900">
                      {t.feelings[rec.feeling]}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span className="text-slate-600 tabular-nums">
                      {formatShortDate(rec.date, language)} ·{' '}
                      {formatTimeDisplay(rec.time)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditForm(rec)}
                      aria-label={t.actions.edit}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    {confirmDeleteId === rec.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (isModifyLocked) {
                            setRequirePinPrompt(true);
                            setConfirmDeleteId(null);
                            return;
                          }
                          onDeleteRecord(rec.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[44px] px-3 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        {t.actions.delete}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (isModifyLocked) {
                            setRequirePinPrompt(true);
                            return;
                          }
                          setConfirmDeleteId(rec.id);
                        }}
                        aria-label={t.actions.delete}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-slate-100">
                  {typeof rec.temperatureF === 'number' && (
                    <div>
                      <p className="text-xs text-slate-500">Temp</p>
                      <p className="text-sm font-bold text-slate-900 tabular-nums">
                        {rec.temperatureF}°F
                      </p>
                    </div>
                  )}
                  {!hideAdultVitals &&
                    typeof rec.bpSystolic === 'number' &&
                    typeof rec.bpDiastolic === 'number' && (
                      <div>
                        <p className="text-xs text-slate-500">BP</p>
                        <p className="text-sm font-bold text-slate-900 tabular-nums">
                          {rec.bpSystolic}/{rec.bpDiastolic}
                        </p>
                      </div>
                    )}
                  {!hideAdultVitals && typeof rec.bloodSugar === 'number' && (
                    <div>
                      <p className="text-xs text-slate-500">Sugar</p>
                      <p className="text-sm font-bold text-slate-900 tabular-nums">
                        {rec.bloodSugar} mg/dL
                      </p>
                    </div>
                  )}
                  {typeof rec.waterGlasses === 'number' && (
                    <div>
                      <p className="text-xs text-slate-500">{t.records.fieldWater}</p>
                      <p className="text-sm font-bold text-slate-900 tabular-nums">
                        {rec.waterGlasses}
                      </p>
                    </div>
                  )}
                  {typeof rec.sleepHours === 'number' && (
                    <div>
                      <p className="text-xs text-slate-500">{t.records.fieldSleep}</p>
                      <p className="text-sm font-bold text-slate-900 tabular-nums">
                        {rec.sleepHours}h
                      </p>
                    </div>
                  )}
                </div>

                {rec.notes && (
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {rec.notes}
                  </p>
                )}

                {hasCautionReading && (
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      {pickText(
                        language,
                        'Reading outside typical comfort range — monitor closely and consult a doctor if it persists.',
                        'సాధారణం కంటే భిన్నమైన విలువ నమోదైంది — తగ్గకపోతే డాక్టర్‌ను సంప్రదించండి.',
                        'सामान्य सीमा से अलग रीडिंग दर्ज हुई है — बने रहने पर डॉक्टर से सलाह लें।'
                      )}
                    </span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
