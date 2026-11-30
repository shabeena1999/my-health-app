import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  ClipboardList,
  Database,
  Home,
  Languages,
  LogOut,
  Menu,
  Pill,
  Stethoscope,
  UserRoundCheck,
  Users,
  X,
} from 'lucide-react';
import { AlertsView } from './components/AlertsView';
import { AarogyaLogo, AuthScreen } from './components/AuthScreen';
import { ConsultationView } from './components/ConsultationView';
import { FamilyPrivacyView } from './components/FamilyPrivacyView';
import { HealthRecordsView } from './components/HealthRecordsView';
import { LocalServicesView } from './components/LocalServicesView';
import { OverviewView } from './components/OverviewView';
import { RemindersView } from './components/RemindersView';
import { SettingsBackupView } from './components/SettingsBackupView';
import { SymptomCheckerView } from './components/SymptomCheckerView';
import { TRANSLATIONS } from './i18n';
import {
  createEmptyState,
  createId,
  sanitizeState,
} from './storage';
import {
  AarogyaState,
  AuthUser,
  ConsultationNote,
  FamilyProfile,
  HealthRecord,
  HealthReminder,
  Language,
  LocalHealthcareService,
  NavTab,
  ParentalControls,
} from './types';
import { getTodayKey } from './utils/date';
import { deriveRecordAlerts } from './utils/healthRules';

export default function App() {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [preAuthLanguage, setPreAuthLanguage] = useState<Language>('en');
  const [state, setState] = useState<AarogyaState>(() => createEmptyState('en'));
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const skipNextSyncRef = useRef(false);

  const isAuthenticated = Boolean(authToken && currentUser);
  const t = TRANSLATIONS[isAuthenticated ? state.language : preAuthLanguage];

  useEffect(() => {
    document.documentElement.lang = isAuthenticated ? state.language : preAuthLanguage;
  }, [isAuthenticated, state.language, preAuthLanguage]);

  useEffect(() => {
    if (!authToken || !currentUser) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch('https://aarogya-mitra-server.onrender.com/api/user/data', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ data: state }),
        signal: controller.signal,
      })
        .then((res) => {
          if (res.status === 401) {
            setAuthToken(null);
            setCurrentUser(null);
            setParentUnlocked(false);
          }
        })
        .catch(() => {
          // Ignore transient network errors or aborts
        });
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [authToken, currentUser, state]);

  const handleAuthenticated = ({
    token,
    user,
    data,
  }: {
    token: string;
    user: AuthUser;
    data: Partial<AarogyaState>;
  }) => {
    const clean = sanitizeState(data);
    skipNextSyncRef.current = true;
    setState(clean);
    setPreAuthLanguage(clean.language);
    setAuthToken(token);
    setCurrentUser(user);
    setActiveTab('home');
    setParentUnlocked(false);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    if (authToken) {
      fetch('https://aarogya-mitra-server.onrender.com/api/auth/logout', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }).catch(() => {
        // Ignore logout network error
      });
    }
    setAuthToken(null);
    setCurrentUser(null);
    setParentUnlocked(false);
    setMobileMenuOpen(false);
    setActiveTab('home');
    setState(createEmptyState(preAuthLanguage));
  };

  const activeProfile = useMemo(() => {
    return (
      state.profiles.find((p) => p.id === state.activeProfileId) ||
      state.profiles[0]
    );
  }, [state.profiles, state.activeProfileId]);

  const activeAlerts = useMemo(() => {
    return deriveRecordAlerts(state.records, state.profiles).filter(
      (alert) => !state.acknowledgedAlertIds.includes(alert.id)
    );
  }, [state.records, state.profiles, state.acknowledgedAlertIds]);

  const navigateTo = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const setLanguage = (language: Language) => {
    setPreAuthLanguage(language);
    setState((prev) => ({ ...prev, language }));
  };

  const handleSelectProfile = (profileId: string) => {
    setState((prev) => ({ ...prev, activeProfileId: profileId }));
  };

  // Profile handlers
  const handleAddProfile = (data: Omit<FamilyProfile, 'id' | 'createdAt'>) => {
    const newProfile: FamilyProfile = {
      ...data,
      id: createId('prof'),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      profiles: [...prev.profiles, newProfile],
      activeProfileId: newProfile.id,
    }));
  };

  const handleUpdateProfile = (id: string, data: Partial<FamilyProfile>) => {
    setState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === id ? { ...p, ...data } : p)),
    }));
  };

  const handleDeleteProfile = (id: string) => {
    setState((prev) => {
      if (prev.profiles.length <= 1) return prev;
      const nextProfiles = prev.profiles.filter((p) => p.id !== id);
      const nextActive =
        prev.activeProfileId === id ? nextProfiles[0].id : prev.activeProfileId;
      return {
        ...prev,
        profiles: nextProfiles,
        activeProfileId: nextActive,
        records: prev.records.filter((r) => r.profileId !== id),
        reminders: prev.reminders.filter((r) => r.profileId !== id),
        consultations: prev.consultations.filter((c) => c.profileId !== id),
      };
    });
  };

  const handleUpdateParentalControls = (data: Partial<ParentalControls>) => {
    setState((prev) => ({
      ...prev,
      parentalControls: { ...prev.parentalControls, ...data },
    }));
  };

  // Health Records handlers
  const handleAddRecord = (data: Omit<HealthRecord, 'id' | 'createdAt'>) => {
    const newRec: HealthRecord = {
      ...data,
      id: createId('rec'),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, records: [newRec, ...prev.records] }));
  };

  const handleUpdateRecord = (id: string, data: Partial<HealthRecord>) => {
    setState((prev) => ({
      ...prev,
      records: prev.records.map((r) => (r.id === id ? { ...r, ...data } : r)),
    }));
  };

  const handleDeleteRecord = (id: string) => {
    setState((prev) => ({
      ...prev,
      records: prev.records.filter((r) => r.id !== id),
    }));
  };

  // Reminders handlers
  const handleAddReminder = (
    data: Omit<HealthReminder, 'id' | 'createdAt' | 'completedDates' | 'active'>
  ) => {
    const newRem: HealthReminder = {
      ...data,
      id: createId('rem'),
      active: true,
      completedDates: [],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, reminders: [...prev.reminders, newRem] }));
  };

  const handleUpdateReminder = (id: string, data: Partial<HealthReminder>) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => (r.id === id ? { ...r, ...data } : r)),
    }));
  };

  const handleToggleReminderToday = (id: string) => {
    const todayKey = getTodayKey();
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => {
        if (r.id !== id) return r;
        const done = r.completedDates.includes(todayKey);
        return {
          ...r,
          completedDates: done
            ? r.completedDates.filter((d) => d !== todayKey)
            : [...r.completedDates, todayKey],
        };
      }),
    }));
  };

  const handleDeleteReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
  };

  // Consultation handlers
  const handleAddConsultation = (
    data: Omit<ConsultationNote, 'id' | 'createdAt' | 'status'>
  ) => {
    const newConsult: ConsultationNote = {
      ...data,
      id: createId('con'),
      status: 'planned',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      consultations: [newConsult, ...prev.consultations],
    }));
  };

  const handleToggleConsultationStatus = (id: string) => {
    setState((prev) => ({
      ...prev,
      consultations: prev.consultations.map((c) =>
        c.id === id
          ? { ...c, status: c.status === 'planned' ? 'completed' : 'planned' }
          : c
      ),
    }));
  };

  const handleDeleteConsultation = (id: string) => {
    setState((prev) => ({
      ...prev,
      consultations: prev.consultations.filter((c) => c.id !== id),
    }));
  };

  // Local Healthcare Services handlers
  const handleAddLocalService = (data: Omit<LocalHealthcareService, 'id'>) => {
    const newService: LocalHealthcareService = {
      ...data,
      id: createId('srv'),
    };
    setState((prev) => ({
      ...prev,
      localServices: [newService, ...prev.localServices],
    }));
  };

  const handleDeleteLocalService = (id: string) => {
    setState((prev) => ({
      ...prev,
      localServices: prev.localServices.filter((s) => s.id !== id),
    }));
  };

  const handleAcknowledgeAlert = (alertId: string) => {
    setState((prev) => ({
      ...prev,
      acknowledgedAlertIds: prev.acknowledgedAlertIds.includes(alertId)
        ? prev.acknowledgedAlertIds
        : [...prev.acknowledgedAlertIds, alertId],
    }));
  };

  // Backup & Clear Data handlers
  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aarogya-mitra-backup-${getTodayKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleRestoreBackup = (rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<AarogyaState>;
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.profiles)) {
        return false;
      }
      const clean = sanitizeState(parsed);
      setState(clean);
      setParentUnlocked(false);
      return true;
    } catch {
      return false;
    }
  };

  const handleClearRecords = () => {
    setState((prev) => ({ ...prev, records: [], acknowledgedAlertIds: [] }));
  };

  const handleClearReminders = () => {
    setState((prev) => ({ ...prev, reminders: [] }));
  };

  const handleClearConsultations = () => {
    setState((prev) => ({ ...prev, consultations: [] }));
  };

  const handleResetAll = () => {
    const empty = createEmptyState(state.language);
    if (currentUser) {
      const ageGroup =
        currentUser.age < 18
          ? 'child'
          : currentUser.age >= 60
          ? 'elderly'
          : 'adult';
      empty.profiles = [
        {
          ...empty.profiles[0],
          id: `prof_${currentUser.id}`,
          name: currentUser.fullName,
          age: currentUser.age,
          ageGroup,
          isChildProtected: ageGroup === 'child',
        },
      ];
      empty.activeProfileId = `prof_${currentUser.id}`;
      empty.parentalControls.enabled = ageGroup === 'child';
    }
    setState(empty);
    setParentUnlocked(false);
  };

  const desktopNavItems: {
    id: NavTab;
    label: string;
    icon: typeof Home;
    badge?: number;
  }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'symptoms', label: t.nav.symptoms, icon: Stethoscope },
    { id: 'records', label: t.nav.records, icon: ClipboardList },
    { id: 'reminders', label: t.nav.reminders, icon: Pill },
    {
      id: 'alerts',
      label: t.nav.alerts,
      icon: AlertTriangle,
      badge: activeAlerts.length,
    },
    { id: 'family', label: t.nav.family, icon: Users },
    { id: 'consultation', label: t.nav.consultation, icon: UserRoundCheck },
    { id: 'services', label: t.nav.services, icon: Building2 },
    { id: 'settings', label: t.nav.settings, icon: Database },
  ];

  const mobileDrawerItems: {
    id: NavTab;
    label: string;
    icon: typeof Home;
    badge?: number;
  }[] = [
    {
      id: 'alerts',
      label: t.nav.alerts,
      icon: AlertTriangle,
      badge: activeAlerts.length,
    },
    { id: 'family', label: t.nav.family, icon: Users },
    { id: 'consultation', label: t.nav.consultation, icon: UserRoundCheck },
    { id: 'services', label: t.nav.services, icon: Building2 },
    { id: 'settings', label: t.nav.settings, icon: Database },
  ];

  const mobileBottomItems: {
    id: NavTab;
    label: string;
    icon: typeof Home;
  }[] = [
    { id: 'home', label: t.mobileNav.home, icon: Home },
    { id: 'symptoms', label: t.mobileNav.symptoms, icon: Stethoscope },
    { id: 'records', label: t.mobileNav.records, icon: ClipboardList },
    { id: 'reminders', label: t.mobileNav.reminders, icon: Pill },
  ];

  if (!authToken || !currentUser) {
    return (
      <AuthScreen
        language={preAuthLanguage}
        onChangeLanguage={setPreAuthLanguage}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 p-5 justify-between overflow-y-auto">
        <div className="space-y-6">
          <div className="px-1 flex items-center gap-3">
            <AarogyaLogo size="sm" />
            <span className="text-xl font-bold tracking-tight text-emerald-700 font-display whitespace-nowrap">
              {t.appName}
            </span>
          </div>

          <nav className="space-y-1" aria-label="Main navigation">
            {desktopNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between gap-2 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-900'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`text-xs font-bold tabular-nums shrink-0 ${
                        isActive ? 'text-emerald-100' : 'text-rose-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Account, 3-Language Quick Switcher & Sign Out */}
        <div className="space-y-3 pt-5 border-t border-slate-200 mt-6">
          <div className="flex items-center justify-between gap-2 px-2 py-2 rounded-xl bg-emerald-50 border border-emerald-100">
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">
                {currentUser.fullName}
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                {currentUser.mobileNumber}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title={t.auth.signOutBtn}
              aria-label={t.auth.signOutBtn}
              className="min-h-[38px] px-2.5 rounded-lg bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-700 hover:text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.auth.signOutBtn}</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
            {(
              [
                { code: 'en', label: 'EN' },
                { code: 'te', label: 'తెలుగు' },
                { code: 'hi', label: 'हिन्दी' },
              ] as const
            ).map((langOpt) => (
              <button
                key={langOpt.code}
                type="button"
                onClick={() => setLanguage(langOpt.code)}
                className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  state.language === langOpt.code
                    ? 'bg-white text-emerald-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {langOpt.label}
              </button>
            ))}
          </div>

          <p className="text-[11px] text-slate-400 px-1 leading-relaxed">
            {t.localPrivacyFooter}
          </p>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen">
        {/* Top Bar (3-zone contract, non-sticky on mobile) */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="lg:hidden text-xl font-bold tracking-tight text-emerald-700 font-display whitespace-nowrap shrink-0">
              {t.appName}
            </span>
            <span className="hidden lg:inline text-sm font-semibold text-slate-500 whitespace-nowrap">
              {desktopNavItems.find((item) => item.id === activeTab)?.label}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('settings')}
              aria-label="Multiple languages"
              className="lg:hidden min-h-[44px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Languages className="w-4 h-4 text-emerald-700" />
              <span>
                {state.language === 'te'
                  ? 'తెలుగు'
                  : state.language === 'hi'
                  ? 'हिन्दी'
                  : 'EN'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('alerts')}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeAlerts.length > 0
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{t.nav.alerts}</span>
              {activeAlerts.length > 0 && (
                <span className="tabular-nums font-bold">
                  ({activeAlerts.length})
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Active Viewport */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6 pb-24 lg:pb-10">
          {activeTab === 'home' && (
            <OverviewView
              language={state.language}
              profiles={state.profiles}
              activeProfile={activeProfile}
              onSelectProfile={handleSelectProfile}
              records={state.records}
              reminders={state.reminders}
              alerts={activeAlerts}
              parentalControls={state.parentalControls}
              parentUnlocked={parentUnlocked}
              onUnlockParent={() => setParentUnlocked(true)}
              onLockParent={() => setParentUnlocked(false)}
              onToggleReminderToday={handleToggleReminderToday}
              onNavigate={navigateTo}
            />
          )}

          {activeTab === 'symptoms' && (
            <SymptomCheckerView
              language={state.language}
              activeProfile={activeProfile}
              onSaveObservation={handleAddRecord}
            />
          )}

          {activeTab === 'records' && (
            <HealthRecordsView
              language={state.language}
              activeProfile={activeProfile}
              records={state.records}
              parentalControls={state.parentalControls}
              parentUnlocked={parentUnlocked}
              onUnlockParent={() => setParentUnlocked(true)}
              onLockParent={() => setParentUnlocked(false)}
              onAddRecord={handleAddRecord}
              onUpdateRecord={handleUpdateRecord}
              onDeleteRecord={handleDeleteRecord}
            />
          )}

          {activeTab === 'reminders' && (
            <RemindersView
              language={state.language}
              activeProfile={activeProfile}
              reminders={state.reminders}
              onAddReminder={handleAddReminder}
              onUpdateReminder={handleUpdateReminder}
              onToggleReminderToday={handleToggleReminderToday}
              onDeleteReminder={handleDeleteReminder}
            />
          )}

          {activeTab === 'alerts' && (
            <AlertsView
              language={state.language}
              activeProfile={activeProfile}
              alerts={activeAlerts}
              onAcknowledgeAlert={handleAcknowledgeAlert}
            />
          )}

          {activeTab === 'family' && (
            <FamilyPrivacyView
              language={state.language}
              profiles={state.profiles}
              activeProfileId={activeProfile.id}
              parentalControls={state.parentalControls}
              parentUnlocked={parentUnlocked}
              onUnlockParent={() => setParentUnlocked(true)}
              onLockParent={() => setParentUnlocked(false)}
              onSelectProfile={handleSelectProfile}
              onAddProfile={handleAddProfile}
              onUpdateProfile={handleUpdateProfile}
              onDeleteProfile={handleDeleteProfile}
              onUpdateParentalControls={handleUpdateParentalControls}
            />
          )}

          {activeTab === 'consultation' && (
            <ConsultationView
              language={state.language}
              activeProfile={activeProfile}
              records={state.records}
              consultations={state.consultations}
              onAddConsultation={handleAddConsultation}
              onToggleConsultationStatus={handleToggleConsultationStatus}
              onDeleteConsultation={handleDeleteConsultation}
            />
          )}

          {activeTab === 'services' && (
            <LocalServicesView
              language={state.language}
              services={state.localServices}
              onAddService={handleAddLocalService}
              onDeleteService={handleDeleteLocalService}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsBackupView
              language={state.language}
              onChangeLanguage={setLanguage}
              onDownloadBackup={handleDownloadBackup}
              onRestoreBackup={handleRestoreBackup}
              onClearRecords={handleClearRecords}
              onClearReminders={handleClearReminders}
              onClearConsultations={handleClearConsultations}
              onResetAll={handleResetAll}
              stateSummary={{
                profiles: state.profiles,
                records: state.records,
                reminders: state.reminders,
                consultations: state.consultations,
              }}
            />
          )}
        </main>
      </div>

      {/* Mobile More Menu Bottom Sheet */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex items-end bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full bg-white rounded-t-3xl border-t border-slate-200 p-5 pb-8 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto" />
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                {t.overview.quickActions}
              </h2>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t.actions.close}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              {mobileDrawerItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`w-full min-h-[52px] px-4 rounded-xl flex items-center justify-between gap-3 text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-50 hover:bg-emerald-50 text-slate-900 border border-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-5 h-5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          isActive ? 'text-emerald-100' : 'text-rose-600'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">
                  {currentUser.fullName}
                </p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {currentUser.mobileNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[44px] px-4 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-semibold text-sm inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.auth.signOutBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation Bar (64px height) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-5 h-16">
          {mobileBottomItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id && !mobileMenuOpen;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`flex flex-col items-center justify-center min-h-[44px] px-1 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-emerald-700'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${
                    isActive ? 'stroke-[2.5]' : 'stroke-[1.75]'
                  }`}
                />
                <span className="text-[11px] font-semibold mt-1 whitespace-nowrap truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`flex flex-col items-center justify-center min-h-[44px] px-1 transition-colors cursor-pointer ${
              mobileMenuOpen ||
              ['alerts', 'family', 'consultation', 'services', 'settings'].includes(
                activeTab
              )
                ? 'text-emerald-700'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Menu className="w-5 h-5 stroke-[2]" />
            <span className="text-[11px] font-semibold mt-1 whitespace-nowrap truncate max-w-full">
              {t.mobileNav.menu}
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
