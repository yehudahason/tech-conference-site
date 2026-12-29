import { useId, useState, type CSSProperties } from 'react';
import { findSpeaker, findTrack, image, type Talk } from '../conference';
import { useSavedSchedule } from './SavedSchedule';

interface TalkCardProps {
  talk: Talk;
  highlight?: boolean;
  initiallyExpanded?: boolean;
  headingLevel?: 2 | 3 | 4;
  showDay?: boolean;
  onBeforeRemove?: (talkId: string) => void;
}

export function TalkCard({ talk, highlight = false, initiallyExpanded = false, headingLevel = 3, showDay = false, onBeforeRemove }: TalkCardProps) {
  const [expanded, setExpanded] = useState(initiallyExpanded);
  const detailsId = useId();
  const speaker = findSpeaker(talk.speakerId);
  const track = findTrack(talk.trackId);
  const { saved, toggle } = useSavedSchedule();
  const bookmarked = saved.includes(talk.id);
  const Heading = `h${headingLevel}` as const;
  return <article data-talk-id={talk.id} className={`talk-card${expanded ? ' expanded' : ''}${highlight ? ' highlight' : ''}`} style={{ '--track-color': track.color } as CSSProperties}>
    <div className="talk-track"><span>{track.name}</span></div>
    <div className="talk-body">
      <div className="talk-heading"><Heading className="talk-title">{talk.title}</Heading><p className="talk-speaker"><strong>{speaker.name}</strong><span> // {speaker.company}</span></p></div>
      <div id={detailsId} hidden={!expanded} className="talk-details"><p>{talk.description}</p><p className="talk-location">Location: {talk.location}</p></div>
      <button type="button" className="details-button" aria-expanded={expanded} aria-controls={detailsId} aria-label={`${expanded ? 'Hide' : 'Show'} details for ${talk.title}`} onClick={() => setExpanded(!expanded)}>
        <img src={image(expanded ? 'icon-minus.svg' : 'icon-plus.svg')} alt="" width="16" height="16" />{expanded ? 'Hide details' : 'Show details'}
      </button>
    </div>
    <div className="talk-ticket">
      <div className="talk-time">{showDay && !highlight && <span className="talk-day">Day {talk.day}</span>}<strong><span className="sr-only">Starts at </span>{talk.startTime}</strong><span><span className="sr-only">Ends at </span>{talk.endTime}</span></div>
      <div className="barcode"><img src={image('pattern-barcode.svg')} width="122" height="40" alt="" /></div>
      {highlight ? <span className="talk-day">Day {talk.day}</span> : <button type="button" className="bookmark-button" aria-pressed={bookmarked} aria-label={`Save ${talk.title} to My Schedule`} onClick={event => {
        if (bookmarked && document.activeElement === event.currentTarget) onBeforeRemove?.(talk.id);
        toggle(talk);
      }}><img src={image(bookmarked ? 'icon-star-filled.svg' : 'icon-star-empty.svg')} width="17" height="16" alt="" /></button>}
    </div>
  </article>;
}
