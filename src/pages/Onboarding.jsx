import { useRef, useState } from 'react';
import {
  Upload, FileText, CircleCheck, Brain, Palette, ListOrdered, Laptop, Building2, Shuffle,
  UserRound, Users, Network, Wallet, TrendingUp, Heart, ShieldCheck, Swords, Mic, LoaderCircle, ArrowRight, ArrowLeft,
} from 'lucide-react';
import { useGame } from '../state/GameContext';
import { parsedCvSample, quizQuestions } from '../data/mock';
import { wait } from '../lib/ai';
import Mascot from '../components/Mascot';
import { Logo } from '../components/Layout';
import { Button, XpChip, PALETTE, cx } from '../components/ui';

const OPTION_ICONS = {
  structured: ListOrdered, logical: Brain, creative: Palette,
  Remote: Laptop, Hybrid: Shuffle, 'On-site': Building2,
  Solo: UserRound, 'Small team': Users, 'Large org': Network,
  Salary: Wallet, Growth: TrendingUp, Impact: Heart, Stability: ShieldCheck,
};
const COLORS = ['blue', 'pink', 'mint', 'orange'];
const STEPS = 2 + quizQuestions.length + 1; // cv, parsed, quiz…, result
const ARCHETYPES = { logical: 'The Strategist', creative: 'The Innovator', structured: 'The Architect' };

export default function Onboarding({ onDone, onExit }) {
  const { completeOnboarding } = useGame();
  const [step, setStep] = useState(0);
  const [cvState, setCvState] = useState('idle');
  const [phase, setPhase] = useState(0);
  const [answers, setAnswers] = useState({});
  const input = useRef(null);

  const parse = async () => {
    setCvState('parsing');
    for (let i = 1; i <= 3; i++) { await wait(600); setPhase(i); }
    setCvState('done');
    setStep(1);
  };

  const quizIdx = step - 2;
  const q = quizQuestions[quizIdx];
  const isResult = step === STEPS - 1;
  const archetype = ARCHETYPES[answers.style] ?? 'The Strategist';

  const finish = () => {
    const weights = { logical: 20, creative: 20, structured: 20 };
    if (answers.style) weights[answers.style] = 60;
    completeOnboarding({ archetype }, { workStyle: weights, setting: answers.setting ?? 'Remote', team: answers.team ?? 'Small team', motivation: answers.motivation ?? 'Growth' });
    onDone();
  };

  /* what Nova says, and how he looks, on each step */
  let nova;
  if (step === 0) nova = { mood: cvState === 'parsing' ? 'thinking' : 'happy', pose: 'wave', accessory: cvState === 'parsing' ? 'magnifier' : 'none', text: cvState === 'parsing' ? 'Reading your CV… this is exciting!' : <>Hi, I’m <b>Nova</b>! First, show me your CV and I’ll build your profile for you.</> };
  else if (step === 1) nova = { mood: 'excited', pose: 'cheer', accessory: 'sparkles', text: <>Wow — <b>{parsedCvSample.years} years</b> of experience and <b>{parsedCvSample.skills.length} skills</b>. Great start!</> };
  else if (q) nova = { mood: quizIdx % 2 ? 'wink' : 'thinking', pose: 'idle', accessory: 'none', text: <>Quick question {quizIdx + 1} of {quizQuestions.length}: <b>{q.question}</b></> };
  else nova = { mood: 'excited', pose: 'cheer', accessory: 'crown', text: <>You’re <b>{archetype}</b>! I lined up your first three quests.</> };

  let cta = null;
  if (step === 1) cta = { label: 'Looks right', act: () => setStep(2) };
  else if (q) cta = { label: quizIdx === quizQuestions.length - 1 ? 'See my result' : 'Next question', act: () => setStep(step + 1), disabled: !answers[q.id] };
  else if (isResult) cta = { label: 'Start my journey · +200 XP', act: finish, variant: 'green' };

  return (
    <div className="min-h-full flex flex-col bg-canvas">
      <header className="h-[72px] px-5 sm:px-8 flex items-center justify-between max-w-[1100px] w-full mx-auto">
        <Logo />
        <button onClick={onExit} className="text-[14px] font-medium text-muted hover:text-ink">Skip for now</button>
      </header>

      <main className="flex-1 px-5 pb-10 max-w-[1100px] w-full mx-auto grid lg:grid-cols-[400px_minmax(0,1fr)] gap-6 lg:gap-10 items-start lg:pt-6">
        {/* Nova column */}
        <div className="lg:sticky lg:top-6 flex lg:flex-col items-end lg:items-center gap-3 lg:gap-0">
          <div className="relative order-2 lg:order-1 flex-1 lg:flex-none bg-white border border-line rounded-[20px] px-4 py-3.5 lg:px-6 lg:py-5 text-[15px] lg:text-[18px] leading-snug shadow-soft animate-pop mb-6 lg:mb-2" key={step}>
            {nova.text}
            <span className="absolute w-3 h-3 bg-white border-line rotate-45 -left-[7px] bottom-5 border-b border-l lg:left-1/2 lg:-ml-1.5 lg:-bottom-[7px] lg:border-l-0 lg:border-r" />
          </div>
          <div className="order-1 lg:order-2 shrink-0">
            <div className="lg:hidden"><Mascot {...nova} size={96} animate="float" /></div>
            <div className="hidden lg:block mt-4"><Mascot {...nova} size={230} animate={isResult ? 'hop' : 'float'} /></div>
          </div>
        </div>

        {/* step content */}
        <div className="bg-white border border-line rounded-[22px] shadow-soft p-5 sm:p-7">
          <div className="flex items-center gap-1.5 mb-6">
            {Array.from({ length: STEPS }, (_, i) => (
              <span key={i} className="relative">
                <svg viewBox="0 0 48 48" width="18" height="18"><path d="M24 2 C26 16 32 22 46 24 C32 26 26 32 24 46 C22 32 16 26 2 24 C16 22 22 16 24 2 Z" fill={i < step ? '#FFC83D' : i === step ? '#0034FF' : '#E3E9F3'} /></svg>
              </span>
            ))}
            <span className="ml-2 text-[13px] text-muted font-medium">Step {step + 1} of {STEPS}</span>
          </div>

          {step === 0 && (
            cvState === 'idle' ? (
              <>
                <h1 className="text-[22px] font-semibold tracking-tight">Upload your CV</h1>
                <button
                  onClick={() => input.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); parse(); }}
                  className="mt-5 w-full rounded-[18px] border-2 border-dashed border-accent bg-brand-50/50 p-10 text-center hover:bg-brand-50 transition-colors"
                >
                  <div className="mx-auto w-14 h-14 rounded-[16px] bg-brand text-white flex items-center justify-center shadow-[0_8px_18px_-8px_rgba(0,52,255,0.7)]"><Upload size={24} /></div>
                  <p className="text-[16px] font-semibold mt-4">Drop your CV here or click to browse</p>
                  <p className="text-[13px] text-muted mt-1">PDF or Word, up to 10 MB</p>
                </button>
                <input ref={input} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => e.target.files[0] && parse()} />
              </>
            ) : (
              <div className="space-y-4 py-4">
                {['Reading your experience', 'Finding your skills', 'Building your profile'].map((t, i) => (
                  <div key={t} className={cx('flex items-center gap-3 text-[16px] font-medium', phase > i ? 'text-ink' : 'text-muted/60')}>
                    {phase > i ? <CircleCheck size={21} className="text-mint" /> : phase === i ? <LoaderCircle size={21} className="text-brand animate-spin" /> : <span className="w-[21px] h-[21px] rounded-full border border-line" />}
                    {t}
                  </div>
                ))}
              </div>
            )
          )}

          {step === 1 && (
            <div className="animate-fade-up">
              <h1 className="text-[22px] font-semibold tracking-tight">Here’s what I found</h1>
              <div className="mt-5 flex items-center gap-3">
                <div className="w-12 h-12 rounded-[14px] bg-brand-50 text-brand flex items-center justify-center"><FileText size={22} /></div>
                <div>
                  <p className="font-semibold text-[16px]">{parsedCvSample.name}</p>
                  <p className="text-[14px] text-muted">{parsedCvSample.title} · {parsedCvSample.location}</p>
                </div>
              </div>
              <p className="text-[13px] text-muted mt-5 mb-2">Skills detected</p>
              <div className="flex flex-wrap gap-2">
                {parsedCvSample.skills.map((s, i) => {
                  const c = PALETTE[COLORS[i % 4]];
                  return <span key={s} className="text-[13px] font-medium rounded-full px-3 py-1.5" style={{ background: c.soft, color: c.dark }}>{s}</span>;
                })}
              </div>
              <p className="text-[13px] text-muted mt-5 mb-1">Experience</p>
              {parsedCvSample.roles.map((r) => <p key={r} className="text-[14px]">{r}</p>)}
            </div>
          )}

          {q && (
            <div key={q.id} className="animate-fade-up">
              <h1 className="text-[22px] font-semibold tracking-tight">{q.question}</h1>
              <div className="mt-5 grid sm:grid-cols-2 gap-3">
                {q.options.map((o, i) => {
                  const Icon = OPTION_ICONS[o.value];
                  const active = answers[q.id] === o.value;
                  const c = PALETTE[COLORS[i % 4]];
                  return (
                    <button
                      key={o.value} onClick={() => setAnswers((a) => ({ ...a, [q.id]: o.value }))}
                      className={cx('text-left p-4 rounded-[16px] border transition-all hover:-translate-y-0.5',
                        active ? 'border-brand ring-4 ring-brand/10 bg-brand-50/50' : 'border-line bg-white hover:border-accent')}
                    >
                      <span className="w-11 h-11 rounded-[12px] flex items-center justify-center" style={{ background: active ? c.main : c.soft, color: active ? '#fff' : c.main }}><Icon size={21} /></span>
                      <span className="block text-[15px] font-semibold mt-3">{o.label}</span>
                      <span className="block text-[13px] text-muted mt-0.5">{o.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {isResult && (
            <div className="animate-fade-up">
              <p className="text-[13px] font-medium text-grape">Your career type</p>
              <h1 className="text-[28px] font-semibold tracking-tight">{archetype}</h1>
              <div className="mt-5 space-y-2.5">
                {[{ icon: Swords, t: 'Land an interview invite', xp: 200, c: 'blue' }, { icon: FileText, t: 'Rewrite your CV summary', xp: 120, c: 'grape' }, { icon: Mic, t: 'Complete a mock interview', xp: 200, c: 'pink' }].map((x) => (
                  <div key={x.t} className="flex items-center gap-3 p-3.5 rounded-[14px] border border-line">
                    <span className="w-10 h-10 rounded-[12px] flex items-center justify-center text-white" style={{ background: PALETTE[x.c].main }}><x.icon size={19} /></span>
                    <span className="flex-1 font-medium">{x.t}</span>
                    <XpChip amount={x.xp} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {cta && (
            <div className="flex items-center justify-between gap-3 mt-7 pt-5 border-t border-line">
              {step > 1 ? (
                <button onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1.5 text-[14px] font-medium text-muted hover:text-ink"><ArrowLeft size={16} /> Back</button>
              ) : <span />}
              <Button size="lg" variant={cta.variant ?? 'primary'} iconRight={ArrowRight} disabled={cta.disabled} onClick={cta.act}>{cta.label}</Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
