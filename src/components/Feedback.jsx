import { Zap, Award, RefreshCw, TrendingUp, X, Gift } from 'lucide-react';
import { useGame } from '../state/GameContext';
import { LEVEL_REWARDS } from '../data/mock';
import Mascot from './Mascot';
import { Button, Modal, PALETTE } from './ui';

const TOAST_STYLE = {
  xp: { icon: Zap, color: 'yellow' },
  achievement: { icon: Award, color: 'grape' },
  recovery: { icon: RefreshCw, color: 'grape' },
  progress: { icon: TrendingUp, color: 'blue' },
};

export function Toasts() {
  const { toasts, dismissToast } = useGame();
  return (
    <div className="fixed bottom-24 lg:bottom-6 right-4 z-50 flex flex-col gap-2 w-[calc(100%-2rem)] max-w-[340px] pointer-events-none">
      {toasts.slice(-3).map((t) => {
        const s = TOAST_STYLE[t.kind] ?? TOAST_STYLE.progress;
        const c = PALETTE[s.color];
        const Icon = s.icon;
        return (
          <div key={t.id} className="pointer-events-auto bg-white border border-line rounded-[18px] p-3 pr-2 flex items-center gap-3 animate-pop">
            <div className="w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0" style={{ background: c.main, boxShadow: `0 10px 22px -10px ${c.dark}`, color: t.kind === 'xp' ? '#5C4100' : '#fff' }}>
              <Icon size={19} strokeWidth={2.6} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold">{t.title}</p>
              <p className="text-[12px] font-semibold text-muted truncate">{t.message}</p>
            </div>
            <button onClick={() => dismissToast(t.id)} className="p-1.5 text-muted hover:text-ink" aria-label="Dismiss"><X size={16} /></button>
          </div>
        );
      })}
    </div>
  );
}

export function LevelUpModal() {
  const { levelUp, setLevelUp } = useGame();
  if (!levelUp) return null;
  return (
    <Modal onClose={() => setLevelUp(null)} className="text-center">
      <div className="flex justify-center -mt-2"><Mascot mood="excited" pose="cheer" accessory="crown" size={170} animate="hop" /></div>
      <div className="mx-auto -mt-1 w-16 h-16 rounded-[18px] bg-brand text-white flex flex-col items-center justify-center">
        <span className="text-[10px] font-semibold opacity-80 leading-none">LEVEL</span>
        <span className="text-[28px] font-bold leading-none">{levelUp.level}</span>
      </div>
      <h2 className="text-[26px] font-bold tracking-tight mt-4">Level up!</h2>
      <p className="text-[16px] text-muted font-semibold mt-1">You’re now a <span className="text-brand font-semibold">{levelUp.title}</span></p>
      <div className="mt-5 rounded-[16px] bg-xp-soft p-4 flex gap-3 items-center text-left">
        <Gift size={26} strokeWidth={2.4} className="text-xp-ink shrink-0" />
        <p className="text-[14px] font-bold text-xp-ink">{LEVEL_REWARDS[levelUp.level] ?? 'A new badge and bonus quests from Nova.'}</p>
      </div>
      <Button className="w-full mt-6" size="lg" onClick={() => setLevelUp(null)}>Keep going</Button>
    </Modal>
  );
}
