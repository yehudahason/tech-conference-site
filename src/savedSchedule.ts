const storageKey = 'devhorizon:saved-talks';

export function loadSavedTalks(storage?: Pick<Storage, 'getItem'>): string[] {
  try {
    const value: unknown = JSON.parse((storage ?? localStorage).getItem(storageKey) ?? '[]');
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  } catch { return []; }
}

export function persistSavedTalks(saved: readonly string[], storage?: Pick<Storage, 'setItem'>) {
  try { (storage ?? localStorage).setItem(storageKey, JSON.stringify(saved)); }
  catch { /* still works in memory */ }
}

export function toggleSavedTalk(saved: readonly string[], talkId: string): string[] {
  return saved.includes(talkId) ? saved.filter(id => id !== talkId) : [...saved, talkId];
}
