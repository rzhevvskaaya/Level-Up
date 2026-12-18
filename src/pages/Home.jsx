import { useState } from 'react';
import { Star, Trophy, RefreshCw, CircleCheck, ArrowRight } from 'lucide-react';
import { useGame } from '../state/GameContext';
import { QUEST_CATEGORIES, jobs } from '../data/mock';
import Mascot from '../components/Mascot';
import FailFlow from '../components/FailFlow';
import QuestAction, { VerifyNote } from '../components/QuestAction';
import Sparks from '../components/Sparks';
import { Card, Button, ProgressBar, MatchPill, CompanyLogo, IconTile, XpChip, PALETTE, cx } from '../components/ui';

const SPARKLE = 'M24 2 C26 16 32 22 46 24 C32 26 26 32 24 46 C22 32 16 26 2 24 C16 22 22 16 24 2 Z';
const GOAL = { x: 92, y: 15 };

/** Quest stars rise from bottom-left toward the "Job offer" star top-right */
function layout(n) {
  return Array.from({ length: n }, (_, i) => {
    const t = n > 1 ? i / (n - 1) : 0;
    return {
      x: 7 + t * 74,
      y: Math.max(16, Math.min(88, 86 - t * 56 + Math.sin(i * 1.9) * 9)),
    };
  });
}

function StarNode({ quest, state, selected, onClick, pos }) {
  const recovery = quest.type === 'recovery';
  return (
    <button
      onClick={onClick}
      aria-label={quest.title}
      title={quest.title}
      className="absolute -translate-x-1/2 -translate-y-1/2 group"
      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
    >
      {state === 'done' && (
        <span className={cx('block transition-transform group-hover:scale-110', quest.completedAt === 'Today' && 'animate-pop', selected && 'scale-125')}>
          <svg viewBox="0 0 48 48" width="34" height="34" className="drop-shadow-[0_0_10px_rgba(255,200,61,0.9)]"><path d={SPARKLE} fill="#FFC83D" /></svg>
        </span>
      )}
      {state === 'current' && (
        <span className="relative flex flex-col items-center">
          <span className="absolute -top-9 hidden sm:block whitespace-nowrap text-[12px] font-semibold text-brand bg-white border border-accent rounded-full px-2.5 py-1 shadow-soft">Next quest</span>
          <span className={cx('w-14 h-14 rounded-full bg-brand flex items-center justify-center animate-pulse-ring', selected && 'ring-4 ring-accent')}>
            <Star size={26} strokeWidth={2} className="fill-white text-white" />
          </span>
        </span>
      )}
      {state === 'future' && (
        <span
          className={cx('w-6 h-6 rounded-full bg-white border-2 flex items-center justify-center transition-transform group-hover:scale-125', recovery ? 'border-grape' : 'border-[#B9CBFF]', selected && 'scale-125 ring-4 ring-accent')}
        >
          {recovery ? <RefreshCw size={11} strokeWidth={3} className="text-grape" /> : <span className="w-1.5 h-1.5 rounded-full bg-[#B9CBFF]" />}
        </span>
      )}
    </button>
  );
}

function QuestPanel({ quest, onFail, onNavigate }) {
  const cat = QUEST_CATEGORIES[quest.category];
  const color = quest.type === 'recovery' ? 'grape' : cat.color;
  const done = quest.status === 'done';
  const multi = quest.progress.total > 1;

  return (
    <div key={quest.id} className="p-5 sm:p-6 border-t border-line flex flex-col md:flex-row md:items-center gap-4 md:gap-6 animate-fade-up">
      <div className="flex items-start gap-4 flex-1 min-w-0">
        <IconTile icon={quest.type === 'recovery' ? RefreshCw : cat.icon} color={color} solid size={48} />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-medium" style={{ color: PALETTE[color].main }}>{quest.type === 'recovery' ? 'Comeback quest' : quest.category}</p>
          <p className="text-[17px] font-semibold leading-snug">{quest.title}</p>
          {!done && <p className="text-[14px] text-muted mt-1 leading-snug">{quest.description}</p>}
          {!done && multi && <ProgressBar value={quest.progress.current} max={quest.progress.total} color={color} label={`${quest.progress.current} / ${quest.progress.total}`} className="mt-3 max-w-[360px]" />}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-end">
        <div className="flex items-center gap-2"><VerifyNote quest={quest} /><XpChip amount={quest.xp} size="md" /></div>
        {done ? (
          <p className="text-[14px] font-medium text-success flex items-center gap-1.5"><CircleCheck size={17} /> Star lit · {quest.completedAt}</p>
        ) : (
          <div className="flex items-center gap-2 ml-auto md:ml-0">
            <button onClick={() => onFail(quest)} className="text-[13px] font-medium text-muted hover:text-ink px-2 whitespace-nowrap">Didn’t work out</button>
            <QuestAction quest={quest} onNavigate={onNavigate} />
          </div>
        )}
      </div>
    </div>
  );
}

function NovaPick({ onNavigate }) {
  const { applied, applyToJob } = useGame();
  const job = jobs.find((j) => j.id === 'j1');
  const done = applied.includes(job.id);
  return (
    <Card className="p-5 flex flex-col">
      <p className="text-[17px] font-semibold">Nova’s pick today</p>
      <div className="flex items-center gap-3 mt-4">
        <CompanyLogo name={job.company} color={job.color} size={46} />
        <div className="flex-1 min-w-0">
          <p className="font-semibold leading-tight truncate">{job.title}</p>
          <p className="text-[13px] text-muted truncate">{job.company} · {job.remote} · ${job.salary[0] / 1000}k–{job.salary[1] / 1000}k</p>
        </div>
        <MatchPill value={job.match} />
      </div>
      <div className="flex gap-2 mt-auto pt-4">
        <Button className="flex-1" variant={done ? 'white' : 'primary'} disabled={done} onClick={() => applyToJob(job)}>
          {done ? 'Applied' : 'Apply'}
        </Button>
        <Button variant="white" icon={ArrowRight} onClick={() => onNavigate('jobs')} aria-label="All jobs" />
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------------- */
export default function Home({ onNavigate }) {
  const { user, quests } = useGame();
  const [selId, setSelId] = useState(null);
  const [failing, setFailing] = useState(null);

  const live = quests.filter((q) => q.status !== 'failed');
  const ordered = [
    ...live.filter((q) => q.status === 'done'),
    ...live.filter((q) => q.status === 'active'),
    ...live.filter((q) => q.status === 'available'),
  ];
  const currentIdx = ordered.findIndex((q) => q.status !== 'done');
  const current = ordered[currentIdx];
  const selected = ordered.find((q) => q.id === selId) ?? current ?? ordered[ordered.length - 1];
  const pos = layout(ordered.length);
  const lit = ordered.filter((q) => q.status === 'done').length;

  const line = !current
    ? <>Every star is lit! Your offer star is next.</>
    : current.progress.total > 1 && current.progress.current > 0
      ? <>Hi {user.firstName}! <b>{current.progress.total - current.progress.current} more</b> and “{current.title}” lights up.</>
      : <>Hi {user.firstName}! Your next star: <b>{current.title}</b>.</>;

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        {/* Nova talking — above the sky on phones */}
        <div className="sm:hidden flex items-end gap-2 px-4 pt-4 pb-1 bg-brand-50">
          <Mascot mood={current ? 'wink' : 'excited'} pose="wave" size={68} animate="float" shadow={false} className="shrink-0" />
          <div className="relative mb-4 bg-white border border-line rounded-[16px] px-3.5 py-2.5 text-[14px] leading-snug shadow-soft">
            {line}
            <span className="absolute bottom-4 -left-[7px] w-3 h-3 bg-white border-b border-l border-line rotate-45" />
          </div>
        </div>
        {/* constellation sky */}
        <div className="relative h-[280px] sm:h-[400px] bg-[linear-gradient(180deg,#EAF0FF_0%,#F7FBFF_100%)]">
          <svg className="absolute inset-0 w-full h-full" aria-hidden="true">
            <defs><pattern id="sky" width="54" height="54" patternUnits="userSpaceOnUse"><circle cx="9" cy="12" r="1.2" fill="#C9D6FF" /><circle cx="36" cy="38" r="0.9" fill="#C9D6FF" /></pattern></defs>
            <rect width="100%" height="100%" fill="url(#sky)" />
          </svg>

          {/* connecting lines */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {pos.map((p, i) => {
              const next = i < pos.length - 1 ? pos[i + 1] : GOAL;
              const litLine = ordered[i].status === 'done' && (i + 1 < ordered.length ? true : false);
              const toCurrent = i + 1 === currentIdx;
              return (
                <line key={i} x1={p.x} y1={p.y} x2={next.x} y2={next.y}
                  stroke={litLine ? (toCurrent ? '#0034FF' : '#FFC83D') : '#B9CBFF'} strokeWidth={litLine ? 2.5 : 1.5}
                  strokeDasharray={litLine ? undefined : '4 5'} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
              );
            })}
          </svg>

          {/* Nova talking (top-left, the sky is empty there) */}
          <div className="absolute left-6 top-4 hidden sm:flex items-start gap-2 max-w-[60%] z-10">
            <Mascot mood={current ? 'wink' : 'excited'} pose="wave" size={124} animate="float" shadow={false} className="shrink-0 hidden sm:block" />
            <div className="relative mt-3 bg-white border border-line rounded-[16px] px-3.5 py-2.5 text-[13px] sm:text-[15px] leading-snug shadow-soft animate-pop">
              {line}
              <span className="absolute top-5 -left-[7px] w-3 h-3 bg-white border-b border-l border-line rotate-45" />
            </div>
          </div>

          {ordered.map((q, i) => (
            <StarNode key={q.id} quest={q} pos={pos[i]} selected={selected?.id === q.id}
              state={q.status === 'done' ? 'done' : i === currentIdx ? 'current' : 'future'}
              onClick={() => setSelId(q.id)} />
          ))}

          {/* goal star */}
          <div className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center" style={{ left: `${GOAL.x}%`, top: `${GOAL.y}%` }}>
            <span className="w-14 h-14 rounded-full bg-white border-2 border-dashed border-brand/40 flex items-center justify-center text-brand/70">
              <Trophy size={24} strokeWidth={2} />
            </span>
            <span className="mt-1.5 text-[12px] font-semibold text-brand/80 whitespace-nowrap">Job offer</span>
          </div>

          {/* legend */}
          <div className="absolute right-4 bottom-3 flex items-center gap-3 text-[12px] text-muted font-medium bg-white/80 backdrop-blur rounded-full px-3 py-1.5 border border-line">
            <span className="flex items-center gap-1"><svg viewBox="0 0 48 48" width="13" height="13"><path d={SPARKLE} fill="#FFC83D" /></svg>{lit} lit</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full border-2 border-[#B9CBFF] bg-white" />{ordered.length - lit} to go</span>
          </div>
        </div>

        {selected && <QuestPanel quest={selected} onFail={setFailing} onNavigate={onNavigate} />}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6">
        <Sparks />
        <NovaPick onNavigate={onNavigate} />
      </div>

      {failing && <FailFlow quest={failing} onClose={() => setFailing(null)} />}
    </div>
  );
}
