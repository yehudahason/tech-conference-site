import { useLayoutEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { publicTracks, talks } from '../conference';
import { TalkCard } from '../components/TalkCard';
import { useSavedSchedule } from '../components/SavedSchedule';
import { filterSchedule, getScheduleFilters, toggleSavedScheduleParams, updateScheduleParams } from '../schedule';

export function Schedule() {
  const [params, setParams] = useSearchParams();
  const { saved } = useSavedSchedule();
  const filters = getScheduleFilters(params, talks, publicTracks);
  const { selectedTalk, day, selectedTracks, onlySaved } = filters;
  const showAllDays = day === 'all';
  const filtered = filterSchedule(talks, filters, saved);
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
    setParams(updateScheduleParams(params, filters, change), { replace: true });
  }
  return <main id="main-content" tabIndex={-1} className="page-content schedule-page">
    <h1 className="page-heading">// schedule</h1>
    <div className="schedule-controls" role="group" aria-label="Schedule filters">
      <button type="button" className="filter-button day-filter" aria-pressed={showAllDays} onClick={() => update(next => next.set('day', 'all'))}>All Days</button>
      {[1, 2, 3].map(value => <button key={value} type="button" className="filter-button day-filter" aria-pressed={day === value} onClick={() => update(next => next.set('day', String(value)))}>Day 0{value}</button>)}
      <span className="filter-separator" aria-hidden="true" />
      {publicTracks.map(track => <button key={track.id} type="button" className="filter-button track-filter" aria-label={track.name === 'Accessibility' ? 'A11y (Accessibility)' : undefined} aria-pressed={selectedTracks.includes(track.id)} onClick={() => update(next => {
        next.delete('track'); (selectedTracks.includes(track.id) ? selectedTracks.filter(id => id !== track.id) : [...selectedTracks, track.id]).forEach(id => next.append('track', id));
      })}>{track.name === 'Accessibility' ? 'A11y' : track.name}</button>)}
      <button ref={savedFilterRef} type="button" className="filter-button saved-filter" aria-pressed={onlySaved} onClick={() => setParams(toggleSavedScheduleParams(params, filters), { replace: true })}>My Schedule</button>
      <button type="button" className="filter-button clear-filter" onClick={() => setParams({}, { replace: true })}>Clear</button>
    </div>
    <div className="page-divider" /><p className="sr-only" role="status">{filtered.length} {filtered.length === 1 ? 'talk' : 'talks'} found {showAllDays ? 'across all days' : `for day ${day}`}.</p>
    <div ref={listRef} className="talk-list">{filtered.length ? filtered.map(talk => <TalkCard key={`${talk.id}-${selectedTalk?.id === talk.id}`} talk={talk} headingLevel={2} showDay={showAllDays} initiallyExpanded={selectedTalk?.id === talk.id} onBeforeRemove={prepareFocusAfterRemoval} />) : <p className="empty-state">{onlySaved && saved.length === 0 ? 'You have not saved any talks yet. Turn off My Schedule and select a star to save a talk.' : `No talks match your filters. Try ${showAllDays ? 'clearing your filters' : 'selecting All Days or clearing your filters'}.`}</p>}</div>
  </main>;
}
