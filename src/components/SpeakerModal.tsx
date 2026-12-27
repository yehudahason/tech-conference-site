import { useEffect, useRef } from 'react';
import { image, speakerTalk, type Speaker } from '../conference';
import { SpeakerAvatar } from './SpeakerCard';
import { TalkCard } from './TalkCard';
import { useSavedSchedule } from './SavedSchedule';

export function SpeakerModal({ speaker, onClose }: { speaker: Speaker; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { announcement } = useSavedSchedule();
  const initialAnnouncement = useRef(announcement);
  useEffect(() => {
    const dialog = ref.current!;
    const previous = document.activeElement as HTMLElement | null;
    const oldOverflow = document.body.style.overflow;
    dialog.showModal(); dialog.querySelector<HTMLButtonElement>('.modal-close')?.focus(); document.body.style.overflow = 'hidden';
    return () => {
      dialog.close(); document.body.style.overflow = oldOverflow;
      const trigger = document.querySelector<HTMLElement>(`[data-speaker-id="${speaker.id}"]`);
      if (previous?.isConnected && previous !== document.body && !dialog.contains(previous)) previous.focus();
      else trigger?.focus();
    };
  }, [speaker.id]);
  return <dialog ref={ref} className="speaker-modal" aria-labelledby="modal-name" onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
  }}>
    <button type="button" className="square-button modal-close" onClick={onClose} aria-label="Close speaker profile"><img src={image('icon-cross.svg')} alt="" width="20" height="20" /></button>
    <div className="modal-profile"><SpeakerAvatar speaker={speaker} /><div><h2 id="modal-name">{speaker.name}</h2><p>{speaker.role} @ {speaker.company}</p></div></div>
    <div className="page-divider" /><p className="modal-bio">{speaker.bio}</p><div className="page-divider" />
    <h3 className="section-label">// Talk</h3><TalkCard talk={speakerTalk(speaker.id)} headingLevel={4} />
    <div className="sr-only" role="status">{announcement !== initialAnnouncement.current ? announcement.message : ''}</div>
  </dialog>;
}
