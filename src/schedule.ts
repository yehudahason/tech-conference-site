import type { Talk, Track } from './conference';

export type ScheduleDay = number | 'all';

export function getScheduleFilters(
  params: URLSearchParams,
  talks: readonly Talk[],
  publicTracks: readonly Track[],
) {
  const selectedTalk = talks.find(talk => talk.id === params.get('talk'));
  const selectedTracks = params.getAll('track').filter(id => publicTracks.some(track => track.id === id));
  const onlySaved = params.get('saved') === 'true';
  const dayParam = params.get('day');
  const dayValue = Number(dayParam ?? selectedTalk?.day ?? 1);
  const day: ScheduleDay = dayParam === 'all' || (dayParam === null && !selectedTalk && (onlySaved || selectedTracks.length > 0))
    ? 'all'
    : [1, 2, 3].includes(dayValue) ? dayValue : 1;
  return { selectedTalk, day, selectedTracks, onlySaved };
}

export function filterSchedule(
  talks: readonly Talk[],
  { day, selectedTracks, onlySaved }: ReturnType<typeof getScheduleFilters>,
  saved: readonly string[],
) {
  return talks.filter(talk => (day === 'all' || talk.day === day)
    && (!selectedTracks.length || selectedTracks.includes(talk.trackId))
    && (!onlySaved || saved.includes(talk.id)));
}

export function updateScheduleParams(
  params: URLSearchParams,
  { day, selectedTalk }: ReturnType<typeof getScheduleFilters>,
  change: (next: URLSearchParams) => void,
) {
  const next = new URLSearchParams(params);
  // Keep the day inferred from a talk link when clearing that link.
  if (selectedTalk && !next.has('day')) next.set('day', String(day));
  next.delete('talk');
  change(next);
  return next;
}

export function toggleSavedScheduleParams(params: URLSearchParams, filters: ReturnType<typeof getScheduleFilters>) {
  return updateScheduleParams(params, filters, next => {
    if (filters.onlySaved) {
      next.delete('saved');
    } else {
      next.set('saved', 'true');
      // A talk link can imply a day, but it is not an explicit day selection.
      if (!params.has('day')) next.delete('day');
    }
  });
}
