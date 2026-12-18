import { useState } from 'react';
import { Sparkles, Clock, CircleHelp, RefreshCw, Check, ChevronDown, Zap } from 'lucide-react';
import { useGame } from '../state/GameContext';
import { QUEST_CATEGORIES } from '../data/mock';
import { wait } from '../lib/ai';
import Mascot, { MascotSays } from '../components/Mascot';
import FailFlow from '../components/FailFlow';
import QuestAction, { VerifyNote } from '../components/QuestAction';
import { Card, Button, Tabs, PALETTE, cx } from '../components/ui';

const RARITY = {
  Easy: { label: 'Common', color: '#737B89', gems: 1 },
  Medium: { label: 'Rare', color: '#0034FF', gems: 2 },
  Hard: { label: 'Epic', color: '#7C5CFC', gems: 3 },
};

function Segments({ current, total, color }) {
  const n = Math.min(total, 10);
  const filled = Math.round((current / total) * n);
  return (
    <div className="flex gap-1">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="h-1.5 flex-1 rounded-full transition-colors" style={{ background: i < filled ? color : '#EDF1F7' }} />
      ))}
    </div>
  );
}

/* Collectible quest card: an "art" header, rarity, XP reward and segmented progress */
function QuestCard({ quest, onFail, onNavigate }) {
  const [why, setWhy] = useState(false);
  const cat = QUEST_CATEGORIES[quest.category];
  const recovery = quest.type === 'recovery';
  const c = PALETTE[recovery ? 'grape' : cat.color];
  const Icon = recovery ? RefreshCw : cat.icon;
  const rar = recovery ? { label: 'Comeback', color: '#7C5CFC', gems: 1 } : RARITY[quest.difficulty];
  const multi = quest.progress.total > 1;
  const active = quest.status === 'active';
  const done = quest.status === 'done';

  return (
    <div className={cx('relative bg-white rounded-[18px] border shadow-soft overflow-hidden flex flex-col transition-transform hover:-translate-y-0.5', quest.isNew ? 'border-grape/50 animate-glow' : 'border-line')}>
      <div className="relative h-[92px] overflow-hidden" style={{ background: c.soft }}>
        <svg className="absolute inset-0 w-full h-full opacity-60" aria-hidden="true">
          <defs><pattern id={`p-${quest.id}`} width="30" height="30" patternUnits="userSpaceOnUse"><path d="M15 9 l1.5 4.5 4.5 1.5 -4.5 1.5 -1.5 4.5 -1.5 -4.5 -4.5 -1.5 4.5 -1.5z" fill="#fff" /></pattern></defs>
          <rect width="100%" height="100%" fill={`url(#p-${quest.id})`} />
        </svg>
        <div className="absolute left-4 top-3.5 flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: rar.color }}>
          {Array.from({ length: rar.gems }, (_, i) => <span key={i} className="w-1.5 h-1.5 rotate-45" style={{ background: rar.color }} />)}
          {rar.label}
        </div>
        <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold text-xp-ink shadow-soft">
          <Zap size={12} className="fill-xp text-xp-ink" />{quest.xp} XP
        </div>
      </div>
      <div className="absolute left-4 top-[64px] w-14 h-14 rounded-[16px] flex items-center justify-center text-white" style={{ background: done ? '#FFC83D' : c.main, boxShadow: `0 8px 18px -8px ${done ? '#E0A100' : c.main}` }}>
        {done ? <Check size={26} strokeWidth={3} /> : <Icon size={26} strokeWidth={2.1} />}
      </div>

      <div className="p-4 pt-8 flex flex-col flex-1">
        <div className="flex items-start gap-2">
          <p className="flex-1 text-[16px] font-semibold leading-snug">{quest.title}</p>
          {!done && (
            <button onClick={() => setWhy((w) => !w)} className={cx('w-8 h-8 -mt-1 rounded-full flex items-center justify-center shrink-0', why ? 'bg-brand-50 text-brand' : 'text-[#AAB4C3] hover:text-brand')} aria-label="Why this quest?">
              <CircleHelp size={19} />
            </button>
          )}
        </div>
        {why ? (
          <div className="mt-2 flex items-start gap-1.5 animate-fade-up">
            <Mascot mood="thinking" size={38} shadow={false} className="shrink-0" />
            <p className="text-[13px] leading-snug bg-brand-50 rounded-[12px] rounded-tl-[4px] px-3 py-2">{quest.reason}</p>
          </div>
        ) : (
          <p className="text-[13px] text-muted mt-1 leading-snug line-clamp-2">{quest.description}</p>
        )}

        {!done && (
          <>
            <div className="mt-4">
              <div className="flex justify-between text-[12px] text-muted mb-1.5">
                <span className="inline-flex items-center gap-3"><span className="inline-flex items-center gap-1"><Clock size={13} /> {quest.due}</span><VerifyNote quest={quest} /></span>
                <span className="tabular-nums">{quest.progress.current}/{quest.progress.total}</span>
              </div>
              <Segments current={quest.progress.current} total={quest.progress.total} color={c.main} />
            </div>
            <div className="flex items-center gap-2 mt-auto pt-4">
              <QuestAction quest={quest} onNavigate={onNavigate} size="sm" className="flex-1" />
              <button onClick={() => onFail(quest)} className="h-9 px-2.5 rounded-[10px] text-[12px] font-medium text-muted hover:text-ink hover:bg-canvas">Didn’t work out</button>
            </div>
          </>
        )}
        {done && <p className="mt-3 text-[13px] font-medium text-success">Star lit · {quest.completedAt}</p>}
      </div>
    </div>
  );
}

export default function Quests({ onNavigate }) {
  const { quests, generateQuest } = useGame();
  const [failing, setFailing] = useState(null);
  const [thinking, setThinking] = useState(false);
  const [filter, setFilter] = useState('All');
  const [showDone, setShowDone] = useState(false);

  const match = (q) => filter === 'All' || q.category === filter;
  const active = quests.filter((q) => q.status === 'active' && match(q));
  const available = quests.filter((q) => q.status === 'available' && match(q));
  const done = quests.filter((q) => q.status === 'done' && match(q));

  const ask = async () => {
    setThinking(true);
    await wait(1000);
    generateQuest();
    setThinking(false);
  };

  const grid = (list) => <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{list.map((q) => <QuestCard key={q.id} quest={q} onFail={setFailing} onNavigate={onNavigate} />)}</div>;

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-end gap-4 justify-between">
        <MascotSays mood={thinking ? 'thinking' : 'excited'} pose="wave" accessory="flag" size={110}>
          {thinking ? 'Looking at your CV and matches for a fresh quest…' : <>Pick a quest, earn XP, and light up your next star. Need something new? Just ask!</>}
        </MascotSays>
        <Button icon={Sparkles} disabled={thinking} onClick={ask} className="md:mb-6 shrink-0">New quest from Nova</Button>
      </div>

      <div className="overflow-x-auto -mx-4 px-4 pb-1">
        <Tabs value={filter} onChange={setFilter} tabs={['All', ...Object.keys(QUEST_CATEGORIES)].map((k) => ({ value: k, label: k }))} />
      </div>

      {active.length > 0 && (
        <section className="mt-7">
          <h2 className="text-[17px] font-semibold mb-3">In progress <span className="text-muted font-normal">· {active.length}</span></h2>
          {grid(active)}
        </section>
      )}
      <section className="mt-8">
        <h2 className="text-[17px] font-semibold mb-3">Available <span className="text-muted font-normal">· {available.length}</span></h2>
        {available.length ? grid(available) : <Card className="p-8 text-center text-muted text-sm">No quests here. Ask Nova for a new one!</Card>}
      </section>
      <section className="mt-8">
        <button onClick={() => setShowDone((s) => !s)} className="flex items-center gap-2 text-[17px] font-semibold mb-3">
          Completed <span className="text-muted font-normal">· {done.length}</span>
          <ChevronDown size={18} className={cx('text-muted transition-transform', showDone && 'rotate-180')} />
        </button>
        {showDone && grid(done)}
      </section>

      {failing && <FailFlow quest={failing} onClose={() => setFailing(null)} />}
    </div>
  );
}
