import type { Talk, Track } from './conference';

export function getScheduleFilters(
  params: URLSearchParams,
  talks: readonly Talk[],
  publicTracks: readonly Track[],
) {
  const selectedTalk = talks.find(talk => talk.id === params.get('talk'));
  const dayValue = Number(params.get('day') ?? selectedTalk?.day ?? 1);
  const day = [1, 2, 3].includes(dayValue) ? dayValue : 1;
  const selectedTracks = params.getAll('track').filter(id => publicTracks.some(track => track.id === id));
  const onlySaved = params.get('saved') === 'true';
  return { selectedTalk, day, selectedTracks, onlySaved };
}

export function filterSchedule(
  talks: readonly Talk[],
  { day, selectedTracks, onlySaved }: ReturnType<typeof getScheduleFilters>,
  saved: readonly string[],
) {
  return talks.filter(talk => talk.day === day
    && (!selectedTracks.length || selectedTracks.includes(talk.trackId))
    && (!onlySaved || saved.includes(talk.id)));
}

export function updateScheduleParams(
  params: URLSearchParams,
  day: number,
  change: (next: URLSearchParams) => void,
) {
  const next = new URLSearchParams(params);
  // Keep the day inferred from a talk link when clearing that link.
  if (next.has('talk') && !next.has('day') && day !== 1) next.set('day', String(day));
  next.delete('talk');
  change(next);
  return next;
}
