import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { avatar, conference, findSpeaker, heroDates, keynote, publicTracks, speakers, talkDate, talks, trackLink } from '../conference';
import { PrimaryLink } from '../components/PrimaryLink';
import { SpeakerCard } from '../components/SpeakerCard';
import { TalkCard } from '../components/TalkCard';

export function Home() {
  const keynoteSpeaker = findSpeaker(keynote.speakerId);
  const tagline = conference.tagline.split(' the ');
  return <main id="main-content" tabIndex={-1} className="home-page">
    <div className="hero-grid">
      <section className="hero"><h1>{tagline[0]}<br />the {tagline[1]}</h1><div className="hero-meta"><span>{heroDates}</span><span>{conference.location.venue}, {conference.location.cityAbbreviation}</span></div></section>
      <section className="keynote" aria-labelledby="keynote-label">
        <div className="keynote-info"><div><p className="keynote-label" id="keynote-label">// Featured Keynote</p><h2>{keynoteSpeaker.name}</h2><p className="keynote-role">{keynoteSpeaker.role}<br />@{keynoteSpeaker.company}</p></div>
          <div className="keynote-talk"><div className="keynote-details"><h3>{keynote.title}</h3><p>{talkDate(keynote.day)} / {keynote.startTime} / {keynote.location}</p></div><PrimaryLink light to={`/schedule?talk=${keynote.id}`}>View Talk</PrimaryLink></div>
        </div>
        <div className="keynote-image"><img alt="" src={avatar(keynoteSpeaker)} width="636" height="500" /></div>
      </section>
    </div>
    <section className="home-section tracks-section"><h2 className="section-label">// Tracks</h2><div className="tracks-grid">{publicTracks.map(track => <Link className="track-card" data-track={track.id} to={trackLink(track)} key={track.id} style={{ '--track-color': track.color } as CSSProperties}><h3>{track.name}</h3><p>{track.description}</p></Link>)}</div></section>
    <section className="home-section"><div className="section-content"><h2 className="section-label">// Featured_Speakers</h2><div className="speaker-grid">{speakers.filter(speaker => speaker.featured).map(speaker => <SpeakerCard key={speaker.id} speaker={speaker} />)}</div></div><div className="center-button"><PrimaryLink to="/speakers">View all speakers</PrimaryLink></div></section>
    <section className="home-section"><div className="section-content"><h2 className="section-label">// Schedule_Highlights</h2><div className="talk-list">{talks.filter(talk => talk.highlighted).map(talk => <TalkCard key={talk.id} talk={talk} highlight />)}</div></div><div className="center-button"><PrimaryLink to="/schedule">View full schedule</PrimaryLink></div></section>
  </main>;
}
