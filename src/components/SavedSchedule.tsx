import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Talk } from '../conference';
import { loadSavedTalks, persistSavedTalks, toggleSavedTalk } from '../savedSchedule';

interface SavedScheduleValue { saved: string[]; toggle: (talk: Talk) => void; announcement: { message: string } }
const SavedScheduleContext = createContext<SavedScheduleValue | null>(null);

export function SavedScheduleProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState(() => loadSavedTalks());
  const [announcement, setAnnouncement] = useState({ message: '' });
  function toggle(talk: Talk) {
    const alreadySaved = saved.includes(talk.id);
    const next = toggleSavedTalk(saved, talk.id);
    setSaved(next);
    persistSavedTalks(next);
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
