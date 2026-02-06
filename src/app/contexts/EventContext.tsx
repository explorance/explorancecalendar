import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CalendarEvent } from '../types/event';
import { generateSampleEvents } from '../utils/sampleData';

interface EventContextType {
  events: CalendarEvent[];
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  updateEvent: (id: string, event: Omit<CalendarEvent, 'id'>) => void;
  deleteEvent: (id: string) => void;
  isAdmin: boolean;
  login: (password: string) => boolean;
  logout: () => void;
}

const EventContext = createContext<EventContextType | undefined>(undefined);

const ADMIN_PASSWORD = 'eXplorance';
const STORAGE_KEY = 'calendar_events';
const AUTH_KEY = 'calendar_admin_auth';

export function EventProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);

  // Load events from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setEvents(JSON.parse(stored));
      } catch (error) {
        console.error('Failed to load events:', error);
      }
    } else {
      // If no events exist, load sample events
      const samples = generateSampleEvents();
      const sampleEvents: CalendarEvent[] = samples.map(sample => ({
        ...sample,
        id: crypto.randomUUID(),
      }));
      setEvents(sampleEvents);
    }

    // Check auth status
    const authStored = sessionStorage.getItem(AUTH_KEY);
    if (authStored === 'true') {
      setIsAdmin(true);
    }
  }, []);

  // Save events to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  }, [events]);

  const addEvent = (event: Omit<CalendarEvent, 'id'>) => {
    const newEvent: CalendarEvent = {
      ...event,
      id: crypto.randomUUID(),
    };
    setEvents([...events, newEvent]);
  };

  const updateEvent = (id: string, event: Omit<CalendarEvent, 'id'>) => {
    setEvents(events.map(e => e.id === id ? { ...event, id } : e));
  };

  const deleteEvent = (id: string) => {
    setEvents(events.filter(e => e.id !== id));
  };

  const login = (password: string): boolean => {
    if (password === ADMIN_PASSWORD) {
      setIsAdmin(true);
      sessionStorage.setItem(AUTH_KEY, 'true');
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem(AUTH_KEY);
  };

  return (
    <EventContext.Provider value={{ events, addEvent, updateEvent, deleteEvent, isAdmin, login, logout }}>
      {children}
    </EventContext.Provider>
  );
}

export function useEvents() {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error('useEvents must be used within EventProvider');
  }
  return context;
}