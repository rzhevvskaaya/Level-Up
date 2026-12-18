import { useMemo, useState } from 'react';
import { ArrowUp, MapPin, Wallet, Heart, CircleCheck, TriangleAlert, Target, Shuffle, ChevronDown, MoveRight, Check, ShieldCheck } from 'lucide-react';
import { useGame } from '../state/GameContext';
import { jobs, searchSuggestions, INVITE_XP } from '../data/mock';
import { parseSearchIntent, rankJobs, wait } from '../lib/ai';
import Mascot, { MascotSays } from '../components/Mascot';
import { Card, Button, ProgressBar, MatchPill, CompanyLogo, Tabs, cx } from '../components/ui';

const BREAKDOWN = { skills: 'Skills', preferences: 'Your preferences', salary: 'Salary', growth: 'Growth' };

function JobCard({ job }) {
  const { user, applied, saved, applyToJob, toggleSave } = useGame();
  const [open, setOpen] = useState(false);
  const isApplied = applied.includes(job.id);
  const isSaved = saved.includes(job.id);
  const mine = user.skills.map((s) => s.name.toLowerCase());
  const matched = job.skills.filter((s) => mine.includes(s.toLowerCase())).length;
  const score = job.score ?? job.match;

  return (
    <Card className="p-5 transition-colors hover:border-accent">
      <div className="flex items-start gap-4">
        <CompanyLogo name={job.company} color={job.color} size={52} />
        <div className="flex-1 min-w-0">
          <p className="text-[17px] font-semibold leading-snug">{job.title}</p>
          <p className="text-[14px] text-muted font-semibold">{job.company}</p>
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            <span className="inline-flex items-center gap-1 text-[12px] font-bold bg-canvas border border-line rounded-full px-2.5 py-1"><MapPin size={13} strokeWidth={2.5} />{job.remote}</span>
            <span className="inline-flex items-center gap-1 text-[12px] font-bold bg-canvas border border-line rounded-full px-2.5 py-1"><Wallet size={13} strokeWidth={2.5} />${job.salary[0] / 1000}k–{job.salary[1] / 1000}k</span>
            <span className="inline-flex items-center gap-1 text-[12px] font-bold bg-brand-50 text-brand rounded-full px-2.5 py-1"><Check size={13} strokeWidth={3} />{matched}/{job.skills.length} skills</span>
          </div>
        </div>
        <MatchPill value={score} />
      </div>

      {job.unexpected && (
        <div className="mt-4 flex items-center gap-2 text-[13px] font-bold bg-[#F0ECFF] text-[#5B3FD6] rounded-[12px] px-3 py-2">
          {job.bridge.split('→')[0].trim()} <MoveRight size={16} strokeWidth={2.6} /> {job.bridge.split('→')[1].trim()}
        </div>
      )}

      {open && (
        <div className="mt-4 grid sm:grid-cols-2 gap-5 animate-fade-up">
          <div className="space-y-2.5">
            {Object.entries(job.breakdown).map(([k, v]) => (
              <div key={k}>
                <div className="flex justify-between text-[13px] font-bold mb-1"><span>{BREAKDOWN[k]}</span><span className="tabular-nums">{v}%</span></div>
                <ProgressBar value={v} size="sm" color={v >= 90 ? 'mint' : v >= 75 ? 'blue' : 'orange'} />
              </div>
            ))}
          </div>
          <div className="flex items-start gap-2">
            <Mascot mood="happy" size={40} shadow={false} className="shrink-0" />
            <div className="bg-brand-50 rounded-[14px] rounded-tl-[4px] px-3.5 py-3 space-y-2">
              {job.reasons.slice(0, 2).map((r) => <p key={r} className="text-[13px] flex gap-1.5"><CircleCheck size={15} className="text-mint shrink-0 mt-0.5" />{r}</p>)}
              {job.gaps.slice(0, 1).map((g) => <p key={g} className="text-[13px] flex gap-1.5 text-muted"><TriangleAlert size={15} className="text-orange shrink-0 mt-0.5" />{g}</p>)}
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 mt-5">
        <Button className="flex-1 sm:flex-none sm:min-w-[170px]" variant={isApplied ? 'white' : 'primary'} disabled={isApplied} icon={isApplied ? CircleCheck : undefined} onClick={() => applyToJob(job)}>
          {isApplied ? 'Applied' : 'Apply'}
        </Button>
        <Button variant="white" onClick={() => toggleSave(job.id)} aria-label={isSaved ? 'Unsave' : 'Save'}>
          <Heart size={18} strokeWidth={2.5} className={isSaved ? 'fill-pink text-pink' : ''} />
        </Button>
        <button onClick={() => setOpen((o) => !o)} className="ml-auto inline-flex items-center gap-1 text-[13px] font-semibold text-brand">
          Why me? <ChevronDown size={16} strokeWidth={2.8} className={cx('transition-transform', open && 'rotate-180')} />
        </button>
      </div>
    </Card>
  );
}

export default function Jobs() {
  const [query, setQuery] = useState('');
  const [intent, setIntent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('best');

  const run = async (text) => {
    const q = (text ?? query).trim();
    if (!q) return;
    setQuery(q); setLoading(true);
    await wait(1100);
    setIntent(parseSearchIntent(q));
    setLoading(false);
  };

  const list = useMemo(() => rankJobs(jobs.filter((j) => (tab === 'surprise' ? j.unexpected : !j.unexpected)), intent), [intent, tab]);

  const bubble = loading
    ? <>Hmm, let me look through 1,284 jobs for you…</>
    : intent
      ? <>Got it! Looking for <b>{intent.chips.filter((c) => c.key !== 'cv').map((c) => c.label).join(' · ') || 'jobs'}</b>. Here are your best fits.</>
      : tab === 'surprise'
        ? <>These jobs use <b>90% of your skills</b> — in industries you’ve never tried. Feeling curious?</>
        : <>Tell me what job you’re dreaming of. I’ll match it to your skills!</>;

  return (
    <div className="max-w-[860px] mx-auto">
      <MascotSays
        mood={loading ? 'thinking' : tab === 'surprise' ? 'surprised' : 'happy'}
        accessory={loading || tab === 'surprise' ? 'magnifier' : 'none'}
        size={110}
      >
        {bubble}
      </MascotSays>

      <div className="mt-2 bg-white border border-line rounded-[20px] p-2 pl-5 flex items-center gap-3 focus-within:border-brand transition-colors">
        <input
          value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && run()}
          placeholder="e.g. a remote job with logical tasks that pays well"
          className="flex-1 h-12 bg-transparent outline-none text-[16px] font-semibold placeholder:text-muted/60 placeholder:font-medium min-w-0"
        />
        <Button size="lg" icon={ArrowUp} disabled={loading || !query.trim()} onClick={() => run()} aria-label="Search">
          <span className="hidden sm:inline">Find jobs</span>
        </Button>
      </div>
      <div className="flex flex-wrap gap-2 mt-3">
        {searchSuggestions.slice(0, 3).map((s) => (
          <button key={s} onClick={() => run(s)} className="text-[13px] font-bold text-muted bg-white border border-line rounded-full px-3.5 py-1.5 hover:text-brand hover:border-accent">
            {s}
          </button>
        ))}
      </div>

      <Tabs
        className="mt-8 mb-5"
        value={tab} onChange={setTab}
        tabs={[{ value: 'best', label: 'For you', icon: Target }, { value: 'surprise', label: 'Surprise me', icon: Shuffle }]}
      />

      <p className="-mt-2 mb-4 text-[13px] text-muted flex items-start gap-2">
        <ShieldCheck size={16} className="text-brand shrink-0 mt-px" />
        <span>Applying doesn’t earn XP — results do. You get +{INVITE_XP} XP when a company invites you to an interview, so apply where you’re a real match.</span>
      </p>
      <div className={cx('space-y-4 transition-opacity', loading && 'opacity-40')}>
        {list.map((j) => <JobCard key={j.id} job={j} />)}
      </div>
    </div>
  );
}
