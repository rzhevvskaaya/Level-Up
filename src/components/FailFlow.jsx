import { useState } from 'react';
import { CircleX, Hourglass, Mountain, RefreshCw, X } from 'lucide-react';
import { useGame } from '../state/GameContext';
import { QUEST_CATEGORIES } from '../data/mock';
import { wait } from '../lib/ai';
import Mascot from './Mascot';
import { Button, Modal, XpChip, IconTile, cx } from './ui';

const REASONS = [
  { label: 'Got rejected', icon: CircleX },
  { label: 'Ran out of time', icon: Hourglass },
  { label: 'Too hard right now', icon: Mountain },
];

/** "This didn't work out" → Nova comforts you and hands over an easier recovery quest. */
export default function FailFlow({ quest, onClose }) {
  const { failQuest } = useGame();
  const [why, setWhy] = useState(null);
  const [busy, setBusy] = useState(false);
  const [recovery, setRecovery] = useState(null);

  const confirm = async () => {
    setBusy(true);
    await wait(700);
    setRecovery(failQuest(quest.id, why));
    setBusy(false);
  };

  return (
    <Modal onClose={onClose}>
      <button onClick={onClose} className="absolute top-4 right-4 p-1.5 text-muted hover:text-ink" aria-label="Close"><X size={20} /></button>
      {!recovery ? (
        <>
          <div className="flex justify-center"><Mascot mood="caring" accessory="heart" size={120} animate="float" /></div>
          <h3 className="text-xl font-semibold text-center mt-2">That’s okay — it happens!</h3>
          <p className="text-[15px] text-muted text-center mt-1">What got in the way of “{quest.title}”?</p>
          <div className="mt-5 space-y-2.5">
            {REASONS.map((o) => (
              <button
                key={o.label} onClick={() => setWhy(o.label)}
                className={cx(
                  'w-full flex items-center gap-3 h-14 px-4 rounded-[16px] border-2 text-left font-bold transition-colors',
                  why === o.label ? 'border-brand bg-brand-50 text-brand' : 'border-line text-ink hover:bg-canvas'
                )}
              >
                <o.icon size={20} strokeWidth={2.4} /> {o.label}
              </button>
            ))}
          </div>
          <Button className="w-full mt-6" size="lg" disabled={!why || busy} onClick={confirm}>
            {busy ? 'Nova is thinking…' : 'Get an easier quest'}
          </Button>
        </>
      ) : (
        <>
          <div className="flex justify-center"><Mascot mood="excited" pose="cheer" accessory="sparkles" size={120} animate="hop" /></div>
          <h3 className="text-xl font-semibold text-center mt-2">Here’s your comeback quest</h3>
          <p className="text-[15px] text-muted text-center mt-1">Smaller step, same direction. Plus a resilience bonus!</p>
          <div className="mt-5 rounded-[18px] border-2 border-accent bg-brand-50/60 p-4 flex items-center gap-3.5">
            <IconTile icon={QUEST_CATEGORIES[recovery.category].icon} color="grape" solid size={48} />
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold text-grape flex items-center gap-1"><RefreshCw size={12} strokeWidth={3} /> Recovery quest</p>
              <p className="font-semibold leading-snug">{recovery.title}</p>
            </div>
            <XpChip amount={recovery.xp} />
          </div>
          <div className="mt-3 flex justify-center"><XpChip amount="+25 bonus" size="md" /></div>
          <Button className="w-full mt-6" size="lg" variant="green" onClick={onClose}>Let’s do it</Button>
        </>
      )}
    </Modal>
  );
}
