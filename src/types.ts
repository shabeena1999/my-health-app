export type Language = 'en' | 'te' | 'hi';

export type NavTab =
  | 'home'
  | 'symptoms'
  | 'records'
  | 'reminders'
  | 'alerts'
  | 'family'
  | 'consultation'
  | 'services'
  | 'settings';

export interface AuthUser {
  id: string;
  fullName: string;
  mobileNumber: string;
  age: number;
  createdAt: string;
}

export type AgeGroup = 'child' | 'adult' | 'elderly';

export type FeelingLevel = 'good' | 'tired' | 'unwell';

export interface FamilyProfile {
  id: string;
  name: string;
  age: number;
  ageGroup: AgeGroup;
  relation: string;
  bloodGroup?: string;
  allergies?: string;
  doctorContact?: string;
  isChildProtected: boolean;
  createdAt: string;
}

export interface HealthRecord {
  id: string;
  profileId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  feeling: FeelingLevel;
  temperatureF?: number;
  bpSystolic?: number;
  bpDiastolic?: number;
  bloodSugar?: number;
  waterGlasses?: number;
  sleepHours?: number;
  notes: string;
  createdAt: string;
}

export type ReminderCategory =
  | 'medicine'
  | 'hydration'
  | 'movement'
  | 'checkup'
  | 'sleep';

export interface HealthReminder {
  id: string;
  profileId: string;
  title: string;
  category: ReminderCategory;
  time: string; // HH:MM
  dosageNote?: string;
  active: boolean;
  completedDates: string[]; // YYYY-MM-DD[]
  createdAt: string;
}

export interface ParentalControls {
  enabled: boolean;
  pin: string; // 4-digit PIN stored locally
  lockChildRecords: boolean;
  hideSensitiveDetailsForChild: boolean;
  requirePinToModify: boolean;
}

export type ConsultationSpecialty =
  | 'general'
  | 'pediatrics'
  | 'geriatrics'
  | 'cardiology'
  | 'nutrition';

export interface ConsultationNote {
  id: string;
  profileId: string;
  specialty: ConsultationSpecialty;
  doctorName: string;
  preferredDate: string; // YYYY-MM-DD
  preferredTime: string; // HH:MM
  questionsForDoctor: string;
  status: 'planned' | 'completed';
  createdAt: string;
}

export type ServiceType = 'hospital' | 'clinic' | 'pharmacy' | 'lab' | 'ambulance';

export interface LocalHealthcareService {
  id: string;
  name: string;
  type: ServiceType;
  phone: string;
  address: string;
  hours: string;
  supportsGroup: 'all' | AgeGroup;
  isCustom?: boolean;
}

export interface AarogyaState {
  language: Language;
  activeProfileId: string;
  profiles: FamilyProfile[];
  records: HealthRecord[];
  reminders: HealthReminder[];
  consultations: ConsultationNote[];
  localServices: LocalHealthcareService[];
  parentalControls: ParentalControls;
  acknowledgedAlertIds: string[];
}

export type SymptomDuration = 'today' | '2to3days' | '4plusdays';

export type GuidanceLevel = 'home_care' | 'consult_doctor' | 'urgent_care';

export interface SymptomOption {
  id: string;
  category: 'general' | 'breathing' | 'stomach' | 'head' | 'skin';
  en: string;
  te: string;
  hi: string;
}

export interface RedFlagOption {
  id: string;
  en: string;
  te: string;
  hi: string;
}

export interface RecordWarningAlert {
  id: string;
  profileId: string;
  profileName: string;
  ageGroup: AgeGroup;
  date: string;
  severity: 'caution' | 'urgent';
  titleEn: string;
  titleTe: string;
  titleHi: string;
  guidanceEn: string;
  guidanceTe: string;
  guidanceHi: string;
}
