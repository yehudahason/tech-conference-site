import { useLayoutEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { publicTracks, talks } from '../conference';
import { TalkCard } from '../components/TalkCard';
import { useSavedSchedule } from '../components/SavedSchedule';

export function Schedule() {
  const [params, setParams] = useSearchParams();
  const { saved } = useSavedSchedule();
  const selectedTalk = talks.find(talk => talk.id === params.get('talk'));
  const dayValue = Number(params.get('day') ?? selectedTalk?.day ?? 1);
  const day = [1, 2, 3].includes(dayValue) ? dayValue : 1;
  const selectedTracks = params.getAll('track').filter(id => publicTracks.some(track => track.id === id));
  const onlySaved = params.get('saved') === 'true';
  const filtered = talks.filter(talk => talk.day === day && (!selectedTracks.length || selectedTracks.includes(talk.trackId)) && (!onlySaved || saved.includes(talk.id)));
  const listRef = useRef<HTMLDivElement>(null);
  const savedFilterRef = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<{ nextTalkId?: string } | null>(null);

  function prepareFocusAfterRemoval(talkId: string) {
    if (!onlySaved) return;
    const index = filtered.findIndex(talk => talk.id === talkId);
    pendingFocus.current = { nextTalkId: (filtered[index + 1] ?? filtered[index - 1])?.id };
  }

  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    if (!pending) return;
    pendingFocus.current = null;
    const nextButton = pending.nextTalkId
      ? listRef.current?.querySelector<HTMLButtonElement>(`[data-talk-id="${pending.nextTalkId}"] .bookmark-button`)
      : null;
    (nextButton ?? savedFilterRef.current)?.focus();
  }, [saved]);

  function update(change: (next: URLSearchParams) => void) {
    const next = new URLSearchParams(params); next.delete('talk'); change(next); setParams(next, { replace: true });
  }
  return <main id="main-content" tabIndex={-1} className="page-content schedule-page">
    <h1 className="page-heading">// schedule</h1>
    <div className="schedule-controls" role="group" aria-label="Schedule filters">
      {[1, 2, 3].map(value => <button key={value} type="button" className="filter-button day-filter" aria-pressed={day === value} onClick={() => update(next => next.set('day', String(value)))}>Day 0{value}</button>)}
      <span className="filter-separator" aria-hidden="true" />
      {publicTracks.map(track => <button key={track.id} type="button" className="filter-button track-filter" aria-label={track.name === 'Accessibility' ? 'A11y (Accessibility)' : undefined} aria-pressed={selectedTracks.includes(track.id)} onClick={() => update(next => {
        next.delete('track'); (selectedTracks.includes(track.id) ? selectedTracks.filter(id => id !== track.id) : [...selectedTracks, track.id]).forEach(id => next.append('track', id));
      })}>{track.name === 'Accessibility' ? 'A11y' : track.name}</button>)}
      <button ref={savedFilterRef} type="button" className="filter-button saved-filter" aria-pressed={onlySaved} onClick={() => update(next => onlySaved ? next.delete('saved') : next.set('saved', 'true'))}>My Schedule</button>
      <button type="button" className="filter-button clear-filter" onClick={() => setParams({}, { replace: true })}>Clear</button>
    </div>
    <div className="page-divider" /><p className="sr-only" role="status">{filtered.length} {filtered.length === 1 ? 'talk' : 'talks'} found for day {day}.</p>
    <div ref={listRef} className="talk-list">{filtered.length ? filtered.map(talk => <TalkCard key={`${talk.id}-${selectedTalk?.id === talk.id}`} talk={talk} headingLevel={2} initiallyExpanded={selectedTalk?.id === talk.id} onBeforeRemove={prepareFocusAfterRemoval} />) : <p className="empty-state">No talks match your filters. Try selecting another day or clearing your filters.</p>}</div>
  </main>;
}
