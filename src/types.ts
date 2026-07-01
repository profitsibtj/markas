export interface CalendarEvent {
  id: string;
  title: string;
  category: 'Gacha' | 'Campaign' | 'Story/Event' | 'Update' | 'Live/Stream' | 'Lainnya';
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  time?: string;     // e.g. "12:00" or "All Day"
  description?: string;
  contributor?: string;
  createdAt?: any;
}

export interface ActivityLog {
  id: string;
  contributor: string;
  action: 'create' | 'edit' | 'delete';
  eventTitle: string;
  timestamp: string; // ISO string
}

export type EventCategory = 'Gacha' | 'Campaign' | 'Story/Event' | 'Update' | 'Live/Stream' | 'Lainnya';

export const CATEGORY_STYLES: Record<EventCategory, { bg: string; text: string; border: string; dot: string; label: string }> = {
  'Gacha': {
    bg: 'bg-pink-50 hover:bg-pink-100 dark:bg-pink-950/20 dark:hover:bg-pink-900/30',
    text: 'text-pink-700 dark:text-pink-300',
    border: 'border-pink-200 dark:border-pink-900/50',
    dot: 'bg-pink-500',
    label: 'Gacha / Banner'
  },
  'Campaign': {
    bg: 'bg-orange-50 hover:bg-orange-100 dark:bg-orange-950/20 dark:hover:bg-orange-900/30',
    text: 'text-orange-700 dark:text-orange-300',
    border: 'border-orange-200 dark:border-orange-900/50',
    dot: 'bg-orange-500',
    label: 'Campaign / Bonus'
  },
  'Story/Event': {
    bg: 'bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/20 dark:hover:bg-blue-900/30',
    text: 'text-blue-700 dark:text-blue-300',
    border: 'border-blue-200 dark:border-blue-900/50',
    dot: 'bg-blue-500',
    label: 'Event Utama / Story'
  },
  'Update': {
    bg: 'bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-900/30',
    text: 'text-red-700 dark:text-red-300',
    border: 'border-red-200 dark:border-red-900/50',
    dot: 'bg-red-500',
    label: 'Update / Maintenance'
  },
  'Live/Stream': {
    bg: 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:hover:bg-emerald-900/30',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-900/50',
    dot: 'bg-emerald-500',
    label: 'Live Stream / Siaran'
  },
  'Lainnya': {
    bg: 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-800/60',
    text: 'text-slate-700 dark:text-slate-300',
    border: 'border-slate-200 dark:border-slate-800',
    dot: 'bg-slate-500',
    label: 'Lain-lain / Pengumuman'
  }
};
