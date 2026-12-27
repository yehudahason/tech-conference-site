import data from './data.json';

export type Talk = (typeof data.talks)[number];
export type Speaker = (typeof data.speakers)[number];
export type Track = (typeof data.tracks)[number];

export const { conference, speakers, talks, tracks } = data;
export const publicTracks = tracks.filter(track => track.name !== 'Keynote');
export const keynote = talks.find(talk => talk.trackId === tracks.find(track => track.name === 'Keynote')?.id)!;
export const findSpeaker = (id: string) => speakers.find(speaker => speaker.id === id)!;
export const findTrack = (id: string) => tracks.find(track => track.id === id)!;
export const speakerTalk = (id: string) => talks.find(talk => talk.speakerId === id)!;
export const image = (name: string) => `${import.meta.env.BASE_URL}assets/images/${name}`;
export const avatar = (speaker: Speaker) => image(speaker.avatar.split('/').pop()!);
export const trackLink = (track: Track) => `/schedule?track=${track.id}`;

const date = new Date(`${conference.startDate}T00:00:00`);
const endDate = new Date(`${conference.endDate}T00:00:00`);
const month = date.toLocaleDateString('en-US', { month: 'short' });
export const dates = `${month} ${date.getDate()}–${endDate.getDate()}, ${date.getFullYear()}`;
export const heroDates = dates.replace('–', '-');
export const talkDate = (day: number) => {
  const sessionDate = new Date(date);
  sessionDate.setDate(date.getDate() + day - 1);
  return sessionDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};
