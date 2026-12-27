import { Link } from 'react-router-dom';
import { avatar, findTrack, speakerTalk, type Speaker } from '../conference';
import type { CSSProperties } from 'react';

export function SpeakerAvatar({ speaker }: { speaker: Speaker }) {
  const track = findTrack(speakerTalk(speaker.id).trackId);
  return <div className="speaker-avatar" style={{ '--track-color': track.color } as CSSProperties}>
    <img src={avatar(speaker)} alt="" width="636" height="500" loading="lazy" />
  </div>;
}

export function SpeakerCard({ speaker, onOpen, headingLevel = 3 }: { speaker: Speaker; onOpen?: () => void; headingLevel?: 2 | 3 }) {
  const Heading = `h${headingLevel}` as const;
  const contents = <><SpeakerAvatar speaker={speaker} /><div className="speaker-content">
    <div className="speaker-info"><Heading className="speaker-name">{speaker.name}</Heading><p className="speaker-role">{speaker.role} @{speaker.company}</p></div>
    <div className="speaker-divider" /><p className="speaker-talk">{speakerTalk(speaker.id).title}</p>
  </div></>;
  return onOpen ? <article className="speaker-card">{contents}<button type="button" className="speaker-card-trigger" data-speaker-id={speaker.id} onClick={onOpen} aria-label={`View ${speaker.name}'s profile`} aria-haspopup="dialog" /></article>
    : <Link className="speaker-card" to={`/speakers?speaker=${speaker.id}`} aria-label={`View ${speaker.name}'s profile`}>{contents}</Link>;
}
