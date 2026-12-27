import { useSearchParams } from 'react-router-dom';
import { speakers } from '../conference';
import { SpeakerCard } from '../components/SpeakerCard';
import { SpeakerModal } from '../components/SpeakerModal';

export function Speakers() {
  const [params, setParams] = useSearchParams();
  const selected = speakers.find(speaker => speaker.id === params.get('speaker'));
  return <main id="main-content" tabIndex={-1} className="page-content speakers-page">
    <h1 className="page-heading">// speakers</h1><div className="page-divider" />
    <div className="speaker-grid">{speakers.map(speaker => <SpeakerCard key={speaker.id} speaker={speaker} headingLevel={2} onOpen={() => setParams({ speaker: speaker.id }, { replace: true })} />)}</div>
    {selected && <SpeakerModal key={selected.id} speaker={selected} onClose={() => setParams({}, { replace: true })} />}
  </main>;
}
