export type MedicationForm = 'قرص' | 'شربت' | 'آمپول' | 'قطره' | 'پماد';

export type TimeOfDay = 'صبح' | 'ظهر' | 'شب' | 'زمان دلخواه';

export type FrequencyType = 'هر روز' | 'هر چند ساعت' | 'روزهای هفته' | 'ماهانه';

export type DoseStatus = 'taken' | 'skipped' | 'pending' | 'snoozed';

export interface Medication {
  id: string;
  name: string;
  form: MedicationForm;
  dose: string;
  times: string[]; // e.g. ["۰۸:۰۰", "۱۴:۰۰", "۲۱:۰۰"]
  frequency: FrequencyType;
  customIntervalHours?: number;
  selectedDays?: string[]; // e.g. ["شنبه", "دوشنبه", "چهارشنبه"]
  monthDay?: number; // 1-31 — used when frequency is 'ماهانه' (day of month to take the medication)
  remainingCount: number;
  totalCount: number;
  alertThreshold: number;
  isActive: boolean;
  familyMemberId: string;
  notes?: string;
  instructions?: string; // e.g. "بعد از غذا با یک لیوان آب کامل"
  reason?: string; // e.g. "گلودرد" — why the medication is being taken
  photoUrl?: string; // Base64 or image URL of medication
  createdAt: string;
  scheduleStartAt?: string; // ISO datetime — when the user chose for the dosing schedule to start counting
}

export interface DoseLog {
  id: string;
  medId: string;
  medName: string;
  medForm: MedicationForm;
  medDose: string;
  scheduledTime: string; // e.g. "۰۸:۰۰ صبح"
  actualTime?: string;
  status: DoseStatus;
  date: string; // YYYY-MM-DD
  familyMemberId: string;
  snoozeUntil?: string; // ISO datetime — when a 'snoozed' dose should reappear on the home stack
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: 'من' | 'مادر' | 'پدر' | 'کودک' | 'همسر' | 'پدربزرگ';
  avatarColor: string;
  bgGradient: string;
  todayStatus: 'completed' | 'pending' | 'warning';
  todayStatusText: string;
  adherenceRate: number; // percentage e.g. 96
}

export interface OnboardingSlide {
  id: number;
  title: string;
  description: string;
  badge: string;
  gradient: string;
  iconType: 'meds' | 'schedule' | 'family' | 'stock';
}

export interface AndroidProjectFile {
  id: string;
  path: string;
  name: string;
  language: 'kotlin' | 'xml' | 'gradle' | 'yaml' | 'properties' | 'json';
  category: 'Clean Architecture' | 'UI Compose' | 'Database Room' | 'WorkManager' | 'Gradle & CI/CD' | 'Config';
  description: string;
  content: string;
}

export type NavigationTab = 
  | 'today' 
  | 'medications' 
  | 'reports'
  | 'interactions'
  | 'add';

export type FontSize = 'small' | 'medium' | 'large';

export interface AppState {
  currentTab: NavigationTab;
  familyMembers: FamilyMember[];
  selectedProfileId: string; // 'me' or member id
  medications: Medication[];
  doseLogs: DoseLog[];
  isDarkMode: boolean;
  hasSeenOnboarding: boolean;
  hasSeenSplash: boolean;
  hasSeenCardGestureTutorial: boolean;
  hasSeenInteractionsDisclaimer: boolean;
  userName: string;
  userAvatarUrl?: string;
  fontSize: FontSize;
}
