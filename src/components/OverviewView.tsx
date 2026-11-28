import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Check,
  ClipboardList,
  Database,
  Lock,
  Pill,
  ShieldCheck,
  Stethoscope,
  Unlock,
  UserRoundCheck,
  Users,
} from 'lucide-react';
import { TRANSLATIONS, formatShortDate, pickText } from '../i18n';
import {
  FamilyProfile,
  HealthRecord,
  HealthReminder,
  Language,
  NavTab,
  ParentalControls,
  RecordWarningAlert,
} from '../types';
import { formatTimeDisplay, getTodayKey } from '../utils/date';
import { PinLockCard } from './PinLockCard';

interface OverviewViewProps {
  language: Language;
  profiles: FamilyProfile[];
  activeProfile: FamilyProfile;
  onSelectProfile: (id: string) => void;
  records: HealthRecord[];
  reminders: HealthReminder[];
  alerts: RecordWarningAlert[];
  parentalControls: ParentalControls;
  parentUnlocked: boolean;
  onUnlockParent: () => void;
  onLockParent: () => void;
  onToggleReminderToday: (id: string) => void;
  onNavigate: (tab: NavTab) => void;
}

export function OverviewView({
  language,
  profiles,
  activeProfile,
  onSelectProfile,
  records,
  reminders,
  alerts,
  parentalControls,
  parentUnlocked,
  onUnlockParent,
  onLockParent,
  onToggleReminderToday,
  onNavigate,
}: OverviewViewProps) {
  const t = TRANSLATIONS[language];
  const todayKey = getTodayKey();

  const isChildLocked =
    parentalControls.enabled &&
    parentalControls.lockChildRecords &&
    activeProfile.ageGroup === 'child' &&
    activeProfile.isChildProtected &&
    !parentUnlocked;

  const profileRecords = records
    .filter((r) => r.profileId === activeProfile.id)
    .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));

  const profileReminders = reminders
    .filter((r) => r.profileId === activeProfile.id && r.active)
    .sort((a, b) => a.time.localeCompare(b.time));

  const profileAlerts = alerts.filter((a) => a.profileId === activeProfile.id);

  const quickDirectory: { id: NavTab; label: string; icon: typeof Stethoscope }[] = [
    { id: 'reminders', label: t.nav.reminders, icon: Pill },
    { id: 'alerts', label: t.nav.alerts, icon: AlertTriangle },
    { id: 'family', label: t.nav.family, icon: Users },
    { id: 'consultation', label: t.nav.consultation, icon: UserRoundCheck },
    { id: 'services', label: t.nav.services, icon: Building2 },
    { id: 'settings', label: t.nav.settings, icon: Database },
  ];

  return (
    <div className="space-y-6">
      {/* Safety Awareness Banner */}
      <section className="bg-emerald-50/90 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5">
        <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed font-medium">
          {t.safetyBanner}
        </p>
      </section>

      {/* Active Family Profile Bar */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-emerald-700">
              {t.actions.switchProfile}
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
              {activeProfile.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {t.ageGroups[activeProfile.ageGroup]}
              <span aria-hidden="true"> · </span>
              <span>{activeProfile.relation}</span>
              {activeProfile.bloodGroup && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>{activeProfile.bloodGroup}</span>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {parentalControls.enabled &&
              activeProfile.ageGroup === 'child' &&
              parentUnlocked && (
                <button
                  type="button"
                  onClick={onLockParent}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>{t.actions.lockNow}</span>
                </button>
              )}
            {parentalControls.enabled && parentUnlocked && (
              <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1 px-2">
                <Unlock className="w-3.5 h-3.5" />
                {t.family.unlockedNotice}
              </span>
            )}
          </div>
        </div>

        {/* Profile Selector */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
          {profiles.map((prof) => {
            const selected = prof.id === activeProfile.id;
            return (
              <button
                key={prof.id}
                type="button"
                onClick={() => onSelectProfile(prof.id)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                  selected
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                }`}
              >
                <span>{prof.name}</span>
                <span
                  className={`text-xs ${
                    selected ? 'text-emerald-100' : 'text-slate-500'
                  }`}
                >
                  ({t.ageGroupsShort[prof.ageGroup]})
                </span>
                {parentalControls.enabled &&
                  prof.ageGroup === 'child' &&
                  prof.isChildProtected && (
                    <Lock
                      className={`w-3.5 h-3.5 ${
                        selected ? 'text-emerald-100' : 'text-slate-500'
                      }`}
                    />
                  )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Primary Two Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('symptoms')}
          className="min-h-[68px] p-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-left flex items-center justify-between gap-4 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <Stethoscope className="w-6 h-6 shrink-0" />
            <span className="text-base font-bold truncate">
              {t.overview.checkSymptomsBtn}
            </span>
          </div>
          <ArrowRight className="w-5 h-5 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('records')}
          className="min-h-[68px] p-5 rounded-2xl bg-white hover:bg-emerald-50/50 border border-slate-200 text-slate-900 text-left flex items-center justify-between gap-4 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <ClipboardList className="w-6 h-6 text-emerald-700 shrink-0" />
            <span className="text-base font-bold truncate">
              {t.overview.logRecordBtn}
            </span>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" />
        </button>
      </div>

      {/* Quick Directory Grid for All Health Sections */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-700">
          {t.overview.quickActions}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {quickDirectory.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="min-h-[52px] px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-800 text-left flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Icon className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="text-xs sm:text-sm font-semibold leading-tight truncate">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {isChildLocked ? (
        <PinLockCard
          language={language}
          expectedPin={parentalControls.pin}
          onUnlocked={onUnlockParent}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Emergency & Health Alerts */}
          <section className="lg:col-span-12 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle
                  className={`w-5 h-5 shrink-0 ${
                    profileAlerts.length > 0 ? 'text-rose-600' : 'text-emerald-700'
                  }`}
                />
                <h2 className="text-lg font-bold text-slate-900">
                  {t.overview.activeAlerts}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('alerts')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold text-emerald-700 hover:bg-emerald-50 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span>{t.overview.viewAllAlerts}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {profileAlerts.length === 0 ? (
              <p className="text-sm text-slate-500">{t.overview.noAlerts}</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {profileAlerts.slice(0, 3).map((alert) => (
                  <li key={alert.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start gap-3">
                      <AlertTriangle
                        className={`w-5 h-5 shrink-0 mt-0.5 ${
                          alert.severity === 'urgent'
                            ? 'text-rose-600'
                            : 'text-amber-600'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900">
                          {pickText(
                            language,
                            alert.titleEn,
                            alert.titleTe,
                            alert.titleHi
                          )}
                        </p>
                        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                          {pickText(
                            language,
                            alert.guidanceEn,
                            alert.guidanceTe,
                            alert.guidanceHi
                          )}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Today's Medicine Reminders */}
          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Pill className="w-5 h-5 text-emerald-700 shrink-0" />
                <h2 className="text-lg font-bold text-slate-900">
                  {t.overview.remindersDue}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('reminders')}
                className="min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold text-emerald-700 hover:bg-emerald-50 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <span>{t.overview.viewAllReminders}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {profileReminders.length === 0 ? (
              <p className="text-sm text-slate-500 py-3">
                {t.reminders.emptyTitle}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {profileReminders.map((rem) => {
                  const isDone = rem.completedDates.includes(todayKey);
                  return (
                    <li key={rem.id} className="py-3 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => onToggleReminderToday(rem.id)}
                        className="w-full min-h-[48px] flex items-center gap-3 text-left rounded-xl p-1 -m-1 hover:bg-slate-50 cursor-pointer"
                      >
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                            isDone
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-white border-slate-300 text-transparent'
                          }`}
                        >
                          <Check className="w-4 h-4 stroke-[2.5]" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-semibold ${
                              isDone ? 'line-through text-slate-400' : 'text-slate-900'
                            }`}
                          >
                            {rem.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {t.reminderCategories[rem.category]}
                            <span aria-hidden="true"> · </span>
                            <span className="tabular-nums">
                              {formatTimeDisplay(rem.time)}
                            </span>
                            {rem.dosageNote && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span>{rem.dosageNote}</span>
                              </>
                            )}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Latest Health Records */}
          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900">
                {t.overview.latestRecords}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('records')}
                className="min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold text-emerald-700 hover:bg-emerald-50 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <span>{t.overview.viewAllRecords}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {profileRecords.length === 0 ? (
              <p className="text-sm text-slate-500 py-3">
                {t.records.emptyTitle}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {profileRecords.slice(0, 3).map((rec) => (
                  <li key={rec.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-800">
                        {t.feelings[rec.feeling]}
                      </span>
                      <span className="tabular-nums">
                        {formatShortDate(rec.date, language)} ·{' '}
                        {formatTimeDisplay(rec.time)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-slate-700 tabular-nums">
                      {typeof rec.temperatureF === 'number' && (
                        <span>Temp: {rec.temperatureF}°F</span>
                      )}
                      {typeof rec.bpSystolic === 'number' &&
                        typeof rec.bpDiastolic === 'number' && (
                          <span>
                            BP: {rec.bpSystolic}/{rec.bpDiastolic}
                          </span>
                        )}
                      {typeof rec.waterGlasses === 'number' && (
                        <span>Water: {rec.waterGlasses}</span>
                      )}
                      {typeof rec.sleepHours === 'number' && (
                        <span>Sleep: {rec.sleepHours}h</span>
                      )}
                    </div>
                    {rec.notes && (
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {rec.notes}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
