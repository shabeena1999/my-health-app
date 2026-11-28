import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  PhoneCall,
  ShieldAlert,
} from 'lucide-react';
import { TRANSLATIONS, formatShortDate, pickText } from '../i18n';
import {
  AgeGroup,
  FamilyProfile,
  Language,
  RecordWarningAlert,
} from '../types';

interface AlertsViewProps {
  language: Language;
  activeProfile: FamilyProfile;
  alerts: RecordWarningAlert[];
  onAcknowledgeAlert: (alertId: string) => void;
}

export function AlertsView({
  language,
  activeProfile,
  alerts,
  onAcknowledgeAlert,
}: AlertsViewProps) {
  const t = TRANSLATIONS[language];
  const [guideAgeGroup, setGuideAgeGroup] = useState<AgeGroup>(
    activeProfile.ageGroup
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          {t.alerts.title}
        </h1>
        <p className="text-sm text-slate-600 mt-1">{t.alerts.subtitle}</p>
      </div>

      {/* Emergency Helplines & Family Doctor */}
      <section className="bg-rose-50 border border-rose-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <PhoneCall className="w-6 h-6 text-rose-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-rose-950">
              {t.alerts.emergencyNumbersTitle}
            </h2>
            <p className="text-sm sm:text-base font-semibold text-rose-900 tabular-nums">
              {t.alerts.emergencyNumbersBody}
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-rose-200/80">
          <p className="text-xs font-semibold text-rose-800">
            {t.alerts.familyDoctorLabel} ({activeProfile.name})
          </p>
          <p className="text-sm font-semibold text-slate-900 mt-0.5">
            {activeProfile.doctorContact || t.alerts.noDoctorSaved}
          </p>
        </div>
      </section>

      {/* Active Alerts from Records */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0" />
          <h2 className="text-lg font-bold text-slate-900">
            {t.alerts.recordAlertsTitle}
          </h2>
        </div>

        {alerts.length === 0 ? (
          <div className="py-4 flex items-center gap-3 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{t.alerts.noRecordAlerts}</span>
          </div>
        ) : (
          <ul className="space-y-3">
            {alerts.map((alert) => (
              <li
                key={alert.id}
                className={`border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  alert.severity === 'urgent'
                    ? 'bg-rose-50/70 border-rose-200'
                    : 'bg-amber-50/70 border-amber-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      alert.severity === 'urgent'
                        ? 'text-rose-700'
                        : 'text-amber-700'
                    }`}
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-600">
                      {alert.profileName} · {t.ageGroupsShort[alert.ageGroup]} ·{' '}
                      <span className="tabular-nums">
                        {formatShortDate(alert.date, language)}
                      </span>
                    </p>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
                      {pickText(
                        language,
                        alert.titleEn,
                        alert.titleTe,
                        alert.titleHi
                      )}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-700 mt-1">
                      {pickText(
                        language,
                        alert.guidanceEn,
                        alert.guidanceTe,
                        alert.guidanceHi
                      )}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onAcknowledgeAlert(alert.id)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold whitespace-nowrap shrink-0 self-end sm:self-center cursor-pointer"
                >
                  {t.alerts.acknowledgeBtn}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Age-Specific Warning Signs Guide */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">
            {t.alerts.ageGuideTitle}
          </h2>

          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl shrink-0">
            {(['child', 'adult', 'elderly'] as const).map((group) => (
              <button
                key={group}
                type="button"
                onClick={() => setGuideAgeGroup(group)}
                className={`min-h-[38px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  guideAgeGroup === group
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.ageGroupsShort[group]}
              </button>
            ))}
          </div>
        </div>

        <ul className="divide-y divide-slate-100">
          {t.alerts.ageGuides[guideAgeGroup].map((item, idx) => (
            <li
              key={idx}
              className="py-3 first:pt-1 last:pb-1 flex items-start gap-3 text-sm sm:text-base text-slate-800"
            >
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
