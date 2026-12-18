import { useState } from 'react';
import {
  MapPin, Pencil, Sparkles, CircleCheck, Circle, RefreshCw, Lock, Trophy, Zap, Send, Briefcase,
  Laptop, Users, TrendingUp, Wallet, Check, LogOut, Brain, Palette, ListOrdered,
} from 'lucide-react';
import { useGame } from '../state/GameContext';
import { wait } from '../lib/ai';
import Mascot from '../components/Mascot';
import { Card, Button, ProgressBar, Avatar, Badge, SectionTitle, PALETTE, cx } from '../components/ui';

const AI_SUMMARY =
  'Data analyst who turns messy retail and logistics data into decisions — 3 years building KPI dashboards used by 40+ managers and automating reporting that saves 6+ hours a week. Now moving into product analytics to run experiments that shape what gets built.';

const ACH_COLORS = ['orange', 'grape', 'pink', 'blue', 'mint', 'yellow', 'grape', 'yellow'];

function SummaryEditor() {
  const { user, updateSummary, quests } = useGame();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(user.summary);
  const [thinking, setThinking] = useState(false);
  const questOpen = quests.some((q) => q.id === 'q2' && q.status !== 'done');

  const improve = async () => {
    setEditing(true); setThinking(true);
    await wait(1000);
    setDraft(AI_SUMMARY); setThinking(false);
  };

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-lg font-semibold">About me</p>
        {!editing && <button onClick={() => setEditing(true)} className="w-9 h-9 rounded-[10px] flex items-center justify-center text-muted hover:bg-canvas" aria-label="Edit"><Pencil size={17} strokeWidth={2.5} /></button>}
      </div>
      {editing ? (
        <div className="mt-3">
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={4} disabled={thinking}
            className={cx('w-full rounded-[14px] border border-line p-3.5 text-[15px] leading-relaxed outline-none focus:border-accent resize-none', thinking && 'opacity-40')} />
          <div className="flex gap-2 mt-3 justify-end">
            <Button size="sm" variant="white" onClick={() => { setEditing(false); setDraft(user.summary); }}>Cancel</Button>
            <Button size="sm" variant="green" icon={Check} disabled={thinking} onClick={() => { updateSummary(draft); setEditing(false); }}>Save</Button>
          </div>
        </div>
      ) : (
        <p className="mt-2 text-[15px] leading-relaxed text-ink/85">{user.summary}</p>
      )}
      {questOpen && !editing && (
        <div className="mt-4 flex items-center gap-3 bg-brand-50 rounded-[16px] p-3">
          <Mascot mood="wink" size={48} shadow={false} className="shrink-0" />
          <p className="flex-1 text-[14px] font-semibold">Want me to make this sound more impressive? It completes a quest too!</p>
          <Button size="sm" icon={Sparkles} onClick={improve}>Improve</Button>
        </div>
      )}
    </Card>
  );
}

export default function Profile({ onRetakeOnboarding, onLogout }) {
  const { user, level, xp, achievements, stats } = useGame();
  const prefs = user.preferences;
  const unlocked = achievements.filter((a) => a.unlocked).length;

  const statTiles = [
    { icon: Trophy, value: stats.questsDone, label: 'Quests done', color: 'orange' },
    { icon: Zap, value: xp.toLocaleString(), label: 'Total XP', color: 'yellow', fill: true },
    { icon: Send, value: stats.applications, label: 'Applications', color: 'blue' },
    { icon: Briefcase, value: stats.interviews, label: 'Interviews', color: 'pink' },
  ];

  return (
    <div className="max-w-[980px] mx-auto">
      {/* header */}
      <Card className="overflow-hidden">
        <div className="h-28 bg-brand relative overflow-hidden">
          <svg className="absolute inset-0 w-full h-full opacity-20" aria-hidden="true">
            <defs><pattern id="pstars" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M23 10 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#fff" /></pattern></defs>
            <rect width="100%" height="100%" fill="url(#pstars)" />
          </svg>
          <div className="absolute right-6 -bottom-4 hidden sm:block"><Mascot mood="cool" pose="shrug" size={110} shadow={false} /></div>
        </div>
        <div className="px-5 sm:px-7 pb-6 -mt-12 relative">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <Avatar initials={user.initials} size={104} className="border-[5px] border-white text-4xl" />
            <div className="flex-1 min-w-0 sm:pt-14">
              <h1 className="text-[26px] font-bold tracking-tight leading-tight">{user.name}</h1>
              <p className="text-[15px] font-semibold text-muted">{user.headline}</p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <Badge tone="grape">{user.archetype}</Badge>
                <Badge tone="brand">Lv {level.level} · {level.title}</Badge>
                <span className="text-[13px] text-muted font-semibold inline-flex items-center gap-1"><MapPin size={14} strokeWidth={2.5} />{user.location}</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 mt-6">
        <div className="space-y-6 min-w-0">
          <section>
            <SectionTitle>Statistics</SectionTitle>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {statTiles.map((s) => {
                const c = PALETTE[s.color];
                return (
                  <Card key={s.label} className="p-4 flex items-center gap-3">
                    <s.icon size={28} strokeWidth={2.5} style={{ color: c.main }} className={s.fill ? 'fill-xp' : ''} />
                    <div className="min-w-0">
                      <p className="text-xl font-bold leading-none tabular-nums">{s.value}</p>
                      <p className="text-[12px] text-muted font-bold mt-1">{s.label}</p>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>

          <section>
            <SectionTitle action={<span className="text-[13px] font-semibold text-muted">{unlocked}/{achievements.length}</span>}>Achievements</SectionTitle>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {achievements.map((a, i) => {
                const Icon = a.icon;
                const c = PALETTE[ACH_COLORS[i % ACH_COLORS.length]];
                return (
                  <Card key={a.id} className={cx('p-4 text-center', a.fresh && 'animate-glow')}>
                    <div
                      className="mx-auto w-16 h-16 rounded-[20px] flex items-center justify-center rotate-[-4deg]"
                      style={a.unlocked ? { background: c.main, boxShadow: `0 10px 22px -10px ${c.dark}`, color: '#fff' } : { background: '#EEF2F8', color: '#B7C0CE' }}
                    >
                      {a.unlocked ? <Icon size={28} strokeWidth={2.4} /> : <Lock size={22} strokeWidth={2.5} />}
                    </div>
                    <p className={cx('text-[14px] font-semibold mt-3 leading-tight', !a.unlocked && 'text-muted')}>{a.title}</p>
                    <p className="text-[12px] text-muted font-semibold mt-1 leading-snug">{a.desc}</p>
                  </Card>
                );
              })}
            </div>
          </section>

          <SummaryEditor />

          <Card className="p-5">
            <p className="text-lg font-semibold">Skills</p>
            <div className="mt-4 grid sm:grid-cols-2 gap-x-8 gap-y-4">
              {user.skills.map((s) => (
                <div key={s.name}>
                  <div className="flex justify-between text-[14px] font-bold mb-1.5"><span>{s.name}</span><span className="text-muted">Lv {s.level}</span></div>
                  <ProgressBar value={s.level} max={5} color={s.level >= 4 ? 'mint' : s.level >= 3 ? 'blue' : 'orange'} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card className="p-5">
            <p className="text-lg font-semibold">CV strength</p>
            <ProgressBar value={stats.profileStrength} color="mint" size="lg" label={`${stats.profileStrength}%`} className="mt-3" />
            <ul className="mt-4 space-y-2.5">
              {user.cvChecklist.map((c) => (
                <li key={c.label} className="flex items-center gap-2.5 text-[14px] font-semibold">
                  {c.done ? <CircleCheck size={19} strokeWidth={2.5} className="text-mint shrink-0" /> : <Circle size={19} strokeWidth={2.5} className="text-[#C9D1DE] shrink-0" />}
                  <span className={c.done ? 'text-ink' : 'text-muted'}>{c.label}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-5">
            <p className="text-lg font-semibold">My dream job</p>
            <div className="mt-4 space-y-3">
              {[
                { key: 'logical', label: 'Logical', icon: Brain, color: 'blue' },
                { key: 'creative', label: 'Creative', icon: Palette, color: 'pink' },
                { key: 'structured', label: 'Structured', icon: ListOrdered, color: 'mint' },
              ].map((r) => (
                <div key={r.key} className="flex items-center gap-3">
                  <r.icon size={18} strokeWidth={2.5} style={{ color: PALETTE[r.color].main }} />
                  <span className="text-[14px] font-bold w-20">{r.label}</span>
                  <ProgressBar value={prefs.workStyle[r.key]} color={r.color} size="sm" className="flex-1" />
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { icon: Laptop, v: prefs.setting },
                { icon: Users, v: prefs.team },
                { icon: TrendingUp, v: prefs.motivation },
                { icon: Wallet, v: `$${prefs.salaryMin / 1000}k+` },
              ].map((p) => (
                <span key={p.v} className="inline-flex items-center gap-1.5 text-[13px] font-bold bg-canvas border border-line rounded-full px-3 py-1.5"><p.icon size={14} strokeWidth={2.5} className="text-muted" />{p.v}</span>
              ))}
            </div>
          </Card>

          <div className="flex flex-col gap-2.5">
            <Button variant="white" icon={RefreshCw} onClick={onRetakeOnboarding}>Re-upload CV / retake quiz</Button>
            <Button variant="ghost" icon={LogOut} onClick={onLogout}>Log out</Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
