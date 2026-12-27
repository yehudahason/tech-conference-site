import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Talk } from '../conference';

const storageKey = 'devhorizon:saved-talks';
interface SavedScheduleValue { saved: string[]; toggle: (talk: Talk) => void; announcement: { message: string } }
const SavedScheduleContext = createContext<SavedScheduleValue | null>(null);

function loadSaved(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  } catch { return []; }
}

export function SavedScheduleProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState(loadSaved);
  const [announcement, setAnnouncement] = useState({ message: '' });
  function toggle(talk: Talk) {
    const alreadySaved = saved.includes(talk.id);
    const next = alreadySaved ? saved.filter(id => id !== talk.id) : [...saved, talk.id];
    setSaved(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* still works in memory */ }
    setAnnouncement({ message: `${talk.title} ${alreadySaved ? 'removed from' : 'added to'} My Schedule.` });
  }
  return <SavedScheduleContext.Provider value={{ saved, toggle, announcement }}>
    {children}<div className="sr-only" role="status">{announcement.message}</div>
  </SavedScheduleContext.Provider>;
}

export function useSavedSchedule() {
  const value = useContext(SavedScheduleContext);
  if (!value) throw new Error('SavedScheduleProvider is required');
  return value;
}
