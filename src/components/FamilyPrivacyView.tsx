import { FormEvent, useState } from 'react';
import {
  Check,
  Lock,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n';
import {
  AgeGroup,
  FamilyProfile,
  Language,
  ParentalControls,
} from '../types';
import { PinLockCard } from './PinLockCard';

interface FamilyPrivacyViewProps {
  language: Language;
  profiles: FamilyProfile[];
  activeProfileId: string;
  parentalControls: ParentalControls;
  parentUnlocked: boolean;
  onUnlockParent: () => void;
  onLockParent: () => void;
  onSelectProfile: (id: string) => void;
  onAddProfile: (data: Omit<FamilyProfile, 'id' | 'createdAt'>) => void;
  onUpdateProfile: (id: string, data: Partial<FamilyProfile>) => void;
  onDeleteProfile: (id: string) => void;
  onUpdateParentalControls: (data: Partial<ParentalControls>) => void;
}

const AGE_GROUPS: AgeGroup[] = ['child', 'adult', 'elderly'];

export function FamilyPrivacyView({
  language,
  profiles,
  activeProfileId,
  parentalControls,
  parentUnlocked,
  onUnlockParent,
  onLockParent,
  onSelectProfile,
  onAddProfile,
  onUpdateProfile,
  onDeleteProfile,
  onUpdateParentalControls,
}: FamilyPrivacyViewProps) {
  const t = TRANSLATIONS[language];

  const [showForm, setShowForm] = useState(false);
  const [editingProfile, setEditingProfile] = useState<FamilyProfile | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [pinSavedFeedback, setPinSavedFeedback] = useState(false);

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('adult');
  const [relation, setRelation] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [allergies, setAllergies] = useState('');
  const [doctorContact, setDoctorContact] = useState('');
  const [isChildProtected, setIsChildProtected] = useState(true);

  const [newPin, setNewPin] = useState(parentalControls.pin);

  const needsPinForPrivacySettings =
    parentalControls.enabled && !parentUnlocked;

  const openAddForm = () => {
    setEditingProfile(null);
    setName('');
    setAge('');
    setAgeGroup('adult');
    setRelation('');
    setBloodGroup('');
    setAllergies('');
    setDoctorContact('');
    setIsChildProtected(true);
    setShowForm(true);
  };

  const openEditForm = (prof: FamilyProfile) => {
    setEditingProfile(prof);
    setName(prof.name);
    setAge(String(prof.age));
    setAgeGroup(prof.ageGroup);
    setRelation(prof.relation);
    setBloodGroup(prof.bloodGroup || '');
    setAllergies(prof.allergies || '');
    setDoctorContact(prof.doctorContact || '');
    setIsChildProtected(prof.isChildProtected);
    setShowForm(true);
  };

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const numericAge = Math.max(0, Math.min(120, Number(age) || 0));
    if (!trimmedName) return;

    const payload: Omit<FamilyProfile, 'id' | 'createdAt'> = {
      name: trimmedName,
      age: numericAge,
      ageGroup,
      relation: relation.trim() || t.ageGroupsShort[ageGroup],
      bloodGroup: bloodGroup.trim() || undefined,
      allergies: allergies.trim() || undefined,
      doctorContact: doctorContact.trim() || undefined,
      isChildProtected: ageGroup === 'child' ? isChildProtected : false,
    };

    if (editingProfile) {
      onUpdateProfile(editingProfile.id, payload);
    } else {
      onAddProfile(payload);
    }
    setShowForm(false);
    setEditingProfile(null);
  };

  const handleSavePin = (e: FormEvent) => {
    e.preventDefault();
    if (newPin.length === 4) {
      onUpdateParentalControls({ pin: newPin });
      setPinSavedFeedback(true);
      setTimeout(() => setPinSavedFeedback(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t.family.title}
          </h1>
          <p className="text-sm text-slate-600 mt-1">{t.family.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>{t.family.addProfile}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleProfileSubmit}
          className="bg-white border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              {editingProfile ? t.family.editProfile : t.family.addProfile}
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
                {t.family.fieldName}
              </label>
              <input
                type="text"
                required
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.family.fieldNamePlaceholder}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.family.fieldAge}
              </label>
              <input
                type="number"
                required
                min="0"
                max="120"
                value={age}
                onChange={(e) => {
                  const val = e.target.value;
                  setAge(val);
                  const n = Number(val);
                  if (!Number.isNaN(n) && val !== '') {
                    if (n < 18) setAgeGroup('child');
                    else if (n >= 60) setAgeGroup('elderly');
                    else setAgeGroup('adult');
                  }
                }}
                placeholder="30"
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base tabular-nums text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-700">
              {t.symptoms.step1}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {AGE_GROUPS.map((group) => (
                <button
                  key={group}
                  type="button"
                  onClick={() => setAgeGroup(group)}
                  className={`min-h-[44px] px-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    ageGroup === group
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  {t.ageGroups[group]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.family.fieldRelation}
              </label>
              <input
                type="text"
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                placeholder={t.family.fieldRelationPlaceholder}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.family.fieldBloodGroup}
              </label>
              <input
                type="text"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                placeholder="O+, A+, B+..."
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.family.fieldAllergies}
              </label>
              <input
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.family.fieldDoctor}
              </label>
              <input
                type="text"
                value={doctorContact}
                onChange={(e) => setDoctorContact(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
              />
            </div>
          </div>

          {ageGroup === 'child' && (
            <label className="flex items-center gap-3 min-h-[48px] p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 cursor-pointer">
              <input
                type="checkbox"
                checked={isChildProtected}
                onChange={(e) => setIsChildProtected(e.target.checked)}
                className="w-5 h-5 accent-emerald-600 rounded"
              />
              <span className="text-sm font-semibold text-emerald-950">
                {t.family.protectChildLabel}
              </span>
            </label>
          )}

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
              {editingProfile ? t.actions.saveChanges : t.actions.save}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {profiles.map((prof) => {
          const isActive = prof.id === activeProfileId;
          return (
            <article
              key={prof.id}
              className={`bg-white border rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                isActive
                  ? 'border-emerald-600 ring-1 ring-emerald-600'
                  : 'border-slate-200'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {prof.name}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t.ageGroups[prof.ageGroup]}
                      <span aria-hidden="true"> · </span>
                      <span>{prof.relation}</span>
                    </p>
                  </div>
                  {prof.ageGroup === 'child' && prof.isChildProtected && (
                    <Lock className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
                  )}
                </div>

                <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-100">
                  <p className="tabular-nums">
                    {t.family.fieldAge}: <strong>{prof.age}</strong>
                    {prof.bloodGroup && (
                      <>
                        {' '}
                        · {prof.bloodGroup}
                      </>
                    )}
                  </p>
                  {prof.allergies && <p>{prof.allergies}</p>}
                  {prof.doctorContact && <p>{prof.doctorContact}</p>}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                {isActive ? (
                  <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1">
                    <Check className="w-4 h-4" />
                    {t.family.activeBadge}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectProfile(prof.id)}
                    className="min-h-[44px] px-3.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold cursor-pointer"
                  >
                    {t.family.selectProfileBtn}
                  </button>
                )}

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditForm(prof)}
                    aria-label={t.actions.edit}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>

                  {profiles.length > 1 &&
                    (confirmDeleteId === prof.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteProfile(prof.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[44px] px-3 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        {t.actions.delete}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(prof.id)}
                        aria-label={t.actions.delete}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Child Privacy & Parental Controls */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t.family.privacySectionTitle}
              </h2>
              <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">
                {t.family.privacySectionBody}
              </p>
            </div>
          </div>

          {parentalControls.enabled && parentUnlocked && (
            <button
              type="button"
              onClick={onLockParent}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>{t.actions.lockNow}</span>
            </button>
          )}
        </div>

        {needsPinForPrivacySettings ? (
          <div className="pt-2">
            <PinLockCard
              language={language}
              expectedPin={parentalControls.pin}
              onUnlocked={onUnlockParent}
              title={t.family.pinPromptTitle}
              body={t.family.pinPromptBody}
            />
          </div>
        ) : (
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between gap-4 min-h-[48px]">
              <div className="flex items-center gap-2.5">
                {parentalControls.enabled ? (
                  <Unlock className="w-4 h-4 text-emerald-700 shrink-0" />
                ) : (
                  <Users className="w-4 h-4 text-slate-400 shrink-0" />
                )}
                <span className="text-sm font-semibold text-slate-900">
                  {t.family.enablePinLabel}
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  onUpdateParentalControls({ enabled: !parentalControls.enabled })
                }
                className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  parentalControls.enabled
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {parentalControls.enabled ? 'ON' : 'OFF'}
              </button>
            </div>

            {parentalControls.enabled && (
              <>
                <form
                  onSubmit={handleSavePin}
                  className="flex flex-wrap items-end gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <div className="space-y-1.5 flex-1 min-w-[180px]">
                    <label className="block text-sm font-semibold text-slate-700">
                      {t.family.setPinLabel}
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={newPin}
                      onChange={(e) =>
                        setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))
                      }
                      placeholder="1234"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-white font-mono tracking-widest text-base text-slate-900"
                    />
                    <p className="text-xs text-slate-500">
                      {t.family.currentPinHint}
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={newPin.length !== 4}
                    className="min-h-[44px] px-5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-sm font-semibold cursor-pointer"
                  >
                    {pinSavedFeedback ? '✓' : t.actions.save}
                  </button>
                </form>

                <div className="space-y-2.5">
                  <label className="flex items-center justify-between gap-4 min-h-[48px] p-3.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                    <span className="text-sm font-medium text-slate-800">
                      {t.family.lockChildRecordsLabel}
                    </span>
                    <input
                      type="checkbox"
                      checked={parentalControls.lockChildRecords}
                      onChange={(e) =>
                        onUpdateParentalControls({
                          lockChildRecords: e.target.checked,
                        })
                      }
                      className="w-5 h-5 accent-emerald-600 shrink-0"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-4 min-h-[48px] p-3.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                    <span className="text-sm font-medium text-slate-800">
                      {t.family.hideSensitiveLabel}
                    </span>
                    <input
                      type="checkbox"
                      checked={parentalControls.hideSensitiveDetailsForChild}
                      onChange={(e) =>
                        onUpdateParentalControls({
                          hideSensitiveDetailsForChild: e.target.checked,
                        })
                      }
                      className="w-5 h-5 accent-emerald-600 shrink-0"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-4 min-h-[48px] p-3.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                    <span className="text-sm font-medium text-slate-800">
                      {t.family.requirePinEditLabel}
                    </span>
                    <input
                      type="checkbox"
                      checked={parentalControls.requirePinToModify}
                      onChange={(e) =>
                        onUpdateParentalControls({
                          requirePinToModify: e.target.checked,
                        })
                      }
                      className="w-5 h-5 accent-emerald-600 shrink-0"
                    />
                  </label>
                </div>
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
