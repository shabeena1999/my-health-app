import { AarogyaState, Language } from './types';
import { addDays, getTodayKey } from './utils/date';

const STORAGE_KEY = 'aarogya_mitra_v2';

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function createSeedState(): AarogyaState {
  const today = getTodayKey();
  const yesterday = addDays(today, -1);
  const tomorrow = addDays(today, 1);
  const nowIso = new Date().toISOString();

  return {
    language: 'en',
    activeProfileId: 'prof_adult_1',
    parentalControls: {
      enabled: true,
      pin: '1234',
      lockChildRecords: true,
      hideSensitiveDetailsForChild: true,
      requirePinToModify: true,
    },
    acknowledgedAlertIds: [],
    profiles: [
      {
        id: 'prof_adult_1',
        name: 'Ananya Rao',
        age: 34,
        ageGroup: 'adult',
        relation: 'Mother / Self',
        bloodGroup: 'O+',
        allergies: 'None noted',
        doctorContact: '+91 98490 00001 (Dr. Kavitha Clinic)',
        isChildProtected: false,
        createdAt: nowIso,
      },
      {
        id: 'prof_child_1',
        name: 'Aarav Rao',
        age: 7,
        ageGroup: 'child',
        relation: 'Son',
        bloodGroup: 'O+',
        allergies: 'Dust sensitivity',
        doctorContact: '+91 98490 00002 (Dr. Suman Pediatrics)',
        isChildProtected: true,
        createdAt: nowIso,
      },
      {
        id: 'prof_elder_1',
        name: 'Venkateswara Rao',
        age: 68,
        ageGroup: 'elderly',
        relation: 'Grandfather',
        bloodGroup: 'B+',
        allergies: 'Low-salt diet advised',
        doctorContact: '+91 98490 00001 (Dr. Kavitha Clinic)',
        isChildProtected: false,
        createdAt: nowIso,
      },
    ],
    records: [
      {
        id: 'rec_seed_1',
        profileId: 'prof_adult_1',
        date: today,
        time: '08:15',
        feeling: 'good',
        temperatureF: 98.4,
        bpSystolic: 118,
        bpDiastolic: 78,
        waterGlasses: 5,
        sleepHours: 7.5,
        notes: 'Morning walk completed. Feeling fresh and energetic.',
        createdAt: nowIso,
      },
      {
        id: 'rec_seed_2',
        profileId: 'prof_child_1',
        date: today,
        time: '07:45',
        feeling: 'good',
        temperatureF: 98.6,
        waterGlasses: 4,
        sleepHours: 9,
        notes: 'Slept well, ate warm breakfast before school.',
        createdAt: nowIso,
      },
      {
        id: 'rec_seed_3',
        profileId: 'prof_elder_1',
        date: yesterday,
        time: '19:30',
        feeling: 'tired',
        temperatureF: 98.5,
        bpSystolic: 144,
        bpDiastolic: 90,
        bloodSugar: 142,
        waterGlasses: 6,
        sleepHours: 6.5,
        notes: 'Slightly elevated evening BP reading. Rested calmly and scheduled checkup.',
        createdAt: nowIso,
      },
    ],
    reminders: [
      {
        id: 'rem_seed_1',
        profileId: 'prof_adult_1',
        title: 'Vitamin D3 & Iron Supplement',
        category: 'medicine',
        dosageNote: '1 tablet after breakfast',
        time: '09:00',
        active: true,
        completedDates: [today],
        createdAt: nowIso,
      },
      {
        id: 'rem_seed_2',
        profileId: 'prof_child_1',
        title: 'Evening milk & warm water hydration',
        category: 'hydration',
        dosageNote: '1 glass after play',
        time: '17:00',
        active: true,
        completedDates: [],
        createdAt: nowIso,
      },
      {
        id: 'rem_seed_3',
        profileId: 'prof_elder_1',
        title: 'Morning Prescribed BP Tablet',
        category: 'medicine',
        dosageNote: '1 tablet after light breakfast',
        time: '08:30',
        active: true,
        completedDates: [],
        createdAt: nowIso,
      },
      {
        id: 'rem_seed_4',
        profileId: 'prof_elder_1',
        title: 'Gentle 20-minute evening walk',
        category: 'movement',
        time: '17:30',
        active: true,
        completedDates: [],
        createdAt: nowIso,
      },
    ],
    consultations: [
      {
        id: 'con_seed_1',
        profileId: 'prof_elder_1',
        specialty: 'general',
        doctorName: 'Dr. Kavitha Family Clinic',
        preferredDate: tomorrow,
        preferredTime: '10:30',
        questionsForDoctor: 'Review evening BP readings from this week and check tablet timing.',
        status: 'planned',
        createdAt: nowIso,
      },
    ],
    localServices: [
      {
        id: 'srv_seed_1',
        name: 'Emergency Medical Ambulance (108)',
        type: 'ambulance',
        phone: '108',
        address: 'Statewide 24/7 Rapid Dispatch',
        hours: 'Open 24 Hours',
        supportsGroup: 'all',
      },
      {
        id: 'srv_seed_2',
        name: 'Primary Health & Family Clinic (PHC)',
        type: 'clinic',
        phone: '104',
        address: 'Main Road Community Health Center',
        hours: '8:00 AM – 8:00 PM',
        supportsGroup: 'all',
      },
      {
        id: 'srv_seed_3',
        name: 'Rainbow Children Care Clinic',
        type: 'hospital',
        phone: '+91 98490 00002',
        address: 'Near Bus Stand Junction',
        hours: '9:00 AM – 9:00 PM',
        supportsGroup: 'child',
      },
      {
        id: 'srv_seed_4',
        name: 'Jan Aushadhi 24/7 Pharmacy',
        type: 'pharmacy',
        phone: '+91 98490 00010',
        address: 'Hospital Circle, Ground Floor',
        hours: 'Open 24 Hours',
        supportsGroup: 'all',
      },
      {
        id: 'srv_seed_5',
        name: 'Senior Care Diagnostics & Lab',
        type: 'lab',
        phone: '+91 98490 00015',
        address: 'Station Road, Home Sample Available',
        hours: '6:30 AM – 7:00 PM',
        supportsGroup: 'elderly',
      },
    ],
  };
}

export function createEmptyState(language: Language = 'en'): AarogyaState {
  const nowIso = new Date().toISOString();
  const seed = createSeedState();
  return {
    language,
    activeProfileId: 'prof_default',
    parentalControls: {
      enabled: false,
      pin: '1234',
      lockChildRecords: true,
      hideSensitiveDetailsForChild: true,
      requirePinToModify: true,
    },
    acknowledgedAlertIds: [],
    profiles: [
      {
        id: 'prof_default',
        name:
          language === 'te'
            ? 'నా ప్రొఫైల్'
            : language === 'hi'
            ? 'मेरी प्रोफ़ाइल'
            : 'My Profile',
        age: 30,
        ageGroup: 'adult',
        relation: language === 'te' ? 'నేను' : language === 'hi' ? 'स्वयं' : 'Self',
        isChildProtected: false,
        createdAt: nowIso,
      },
    ],
    records: [],
    reminders: [],
    consultations: [],
    localServices: seed.localServices,
  };
}

export function sanitizeState(raw: Partial<AarogyaState>): AarogyaState {
  const seed = createSeedState();
  const lang: Language =
    raw.language === 'te' ? 'te' : raw.language === 'hi' ? 'hi' : 'en';
  const profiles =
    Array.isArray(raw.profiles) && raw.profiles.length > 0
      ? raw.profiles
      : seed.profiles;

  return {
    language: lang,
    activeProfileId:
      typeof raw.activeProfileId === 'string' &&
      profiles.some((p) => p.id === raw.activeProfileId)
        ? raw.activeProfileId
        : profiles[0].id,
    profiles,
    records: Array.isArray(raw.records) ? raw.records : [],
    reminders: Array.isArray(raw.reminders) ? raw.reminders : [],
    consultations: Array.isArray(raw.consultations) ? raw.consultations : [],
    localServices:
      Array.isArray(raw.localServices) && raw.localServices.length > 0
        ? raw.localServices
        : seed.localServices,
    parentalControls: raw.parentalControls
      ? {
          enabled: Boolean(raw.parentalControls.enabled),
          pin:
            typeof raw.parentalControls.pin === 'string' &&
            raw.parentalControls.pin.length === 4
              ? raw.parentalControls.pin
              : '1234',
          lockChildRecords: raw.parentalControls.lockChildRecords ?? true,
          hideSensitiveDetailsForChild:
            raw.parentalControls.hideSensitiveDetailsForChild ?? true,
          requirePinToModify: raw.parentalControls.requirePinToModify ?? true,
        }
      : seed.parentalControls,
    acknowledgedAlertIds: Array.isArray(raw.acknowledgedAlertIds)
      ? raw.acknowledgedAlertIds
      : [],
  };
}

export function loadAarogyaState(): AarogyaState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return sanitizeState(JSON.parse(raw) as Partial<AarogyaState>);
  } catch {
    return createSeedState();
  }
}

export function saveAarogyaState(state: AarogyaState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
