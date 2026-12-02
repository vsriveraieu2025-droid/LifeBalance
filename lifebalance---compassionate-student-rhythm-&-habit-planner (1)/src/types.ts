export type LifePillar = 'study' | 'movement' | 'rest' | 'social';

export interface CommitmentItem {
  id: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  dayNumber: number;
  time: string;
  title: string;
  subtitle: string;
  location?: string;
  durationMinutes: number;
  category: LifePillar;
  isFixed: boolean;
  isCompleted?: boolean;
  isConflict?: boolean;
  conflictDetails?: string;
  easierOption?: {
    title: string;
    subtitle: string;
    durationMinutes: number;
    description: string;
  };
}

export interface TodayTask {
  id: string;
  title: string;
  originalTitle: string;
  category: LifePillar;
  categoryBadge: string;
  time: string;
  durationMinutes: number;
  isCompleted: boolean;
  isUpNext?: boolean;
  restoredLabel?: string;
  easierStep?: string;
  isEasierApplied?: boolean;
  swapOption?: {
    text: string;
    targetTitle: string;
    targetBadge: string;
  };
  isSwapped?: boolean;
  location?: string;
}

export type ActiveScreen = 'today' | 'week' | 'review' | 'settings';

export type HeadspaceMood = 'Energized' | 'Steady' | 'Low' | 'Overload';

export interface UserPreferences {
  name: string;
  role: string;
  academicTerm: string;
  selectedCategories: string[];
  peakFocusHour: 'Morning' | 'Afternoon' | 'Evening';
  fallbackStrategy: 'easier' | 'reschedule';
  dailyBufferMinutes: number;
  quietHours: string;
}
