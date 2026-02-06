export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: string; // ISO date string (start date)
  endDate?: string; // ISO date string (end date) - optional for multi-day events
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  location: string;
  tags: string[];
}

export type ViewMode = 'month' | 'week' | 'day';