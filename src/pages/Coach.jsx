import { useEffect, useRef, useState } from 'react';
import { Mic, ScanSearch, BookOpen, Send, ArrowLeft, Star, Check, Lightbulb, CircleCheck, Plus, RotateCcw, ChevronDown, ArrowRight } from 'lucide-react';
import { useGame } from '../state/GameContext';
import { interviewRoles, interviewQuestions, questionBank, sampleRejection } from '../data/mock';
import { decodeRejection, evaluateAnswer, wait } from '../lib/ai';
import Mascot, { MascotSays } from '../components/Mascot';
import { Card, Button, Avatar, Typing, XpChip, PALETTE, cx } from '../components/ui';

/* ================================================================ */
function Stars({ score }) {
  const n = Math.round(score / 2);
  return (
    <span className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={18} strokeWidth={2.4} className={i <= n ? 'fill-xp text-xp' : 'text-[#D5DCE6]'} />)}
    </span>
  );
}

function Interview({ onBack }) {
  const { user, quests, completeQuest, addXp, unlockAchievement, bumpDaily, progressByKey } = useGame();
  const [role, setRole] = useState(null);
  const [messages, setMessages] = useState([]);
  const [idx, setIdx] = useState(0);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [scores, setScores] = useState([]);
  const [finished, setFinished] = useState(false);
  const endRef = useRef(null);
  const questions = role ? interviewQuestions[role] : [];

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [messages, typing]);

  const start = async (r) => {
    setRole(r); setIdx(0); setScores([]); setFinished(false); setMessages([]);
    setTyping(true); await wait(600);
    setMessages([{ from: 'ai', text: `Hi ${user.firstName}! I’ll be your interviewer for ${r}. Answer like you would out loud — I’ll score each answer.` }, { from: 'ai', q: true, text: interviewQuestions[r][0].q, tag: interviewQuestions[r][0].type }]);
    setTyping(false);
  };

  const send = async () => {
    const a = draft.trim();
    if (!a || typing || finished) return;
    const q = questions[idx];
    setDraft('');
    setMessages((m) => [...m, { from: 'user', text: a }]);
    setTyping(true); await wait(850);
    const fb = evaluateAnswer(a, q);
    setScores((s) => [...s, fb.score]);
    bumpDaily('practice');
    progressByKey('practice');
    setMessages((m) => [...m, { from: 'ai', fb }]);
    if (idx + 1 < questions.length) {
      await wait(650);
      setMessages((m) => [...m, { from: 'ai', q: true, text: questions[idx + 1].q, tag: questions[idx + 1].type }]);
      setIdx(idx + 1);
    } else {
      setFinished(true);
      const quest = quests.find((x) => x.trackKey === 'interview' && x.status !== 'done' && x.status !== 'failed');
      if (quest) completeQuest(quest.id);
      else { addXp(120, `Mock interview finished: ${role}`); unlockAchievement('interview'); }
    }
    setTyping(false);
  };

  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;

  if (!role) {
    return (
      <div className="max-w-[640px] mx-auto">
        <BackLink onBack={onBack} />
        <MascotSays mood="focused" accessory="headset" size={120}>Which role should I interview you for?</MascotSays>
        <div className="mt-4 space-y-3">
          {interviewRoles.map((r) => (
            <button key={r} onClick={() => start(r)} className="w-full h-16 px-5 rounded-[18px] bg-white border border-line flex items-center justify-between text-[16px] font-semibold hover:border-accent">
              {r} <ArrowRight size={20} strokeWidth={2.6} className="text-brand" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[720px] mx-auto">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => setRole(null)} className="w-10 h-10 rounded-[12px] flex items-center justify-center text-muted hover:bg-white" aria-label="Back"><ArrowLeft size={22} strokeWidth={2.6} /></button>
        <Mascot mood="focused" accessory="headset" size={44} shadow={false} />
        <div className="flex-1">
          <p className="text-[15px] font-semibold">{role} interview</p>
          <p className="text-[13px] text-muted">{finished ? 'Finished' : `Question ${idx + 1} of ${questions.length}`} · {scores.length ? `avg ${avg.toFixed(1)}/10` : 'no score yet'}</p>
        </div>
      </div>

      <Card className="flex flex-col h-[calc(100vh-260px)] min-h-[460px]">
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.map((m, i) => {
            if (m.fb) {
              return (
                <div key={i} className="ml-11 max-w-[85%] rounded-[18px] border border-line p-4 animate-pop">
                  <div className="flex items-center justify-between gap-3"><Stars score={m.fb.score} /><span className="text-sm font-semibold tabular-nums">{m.fb.score}/10</span></div>
                  {m.fb.strengths[0] && <p className="text-[14px] mt-3 flex gap-2"><CircleCheck size={17} className="text-mint shrink-0 mt-0.5" />{m.fb.strengths[0]}</p>}
                  {m.fb.improve[0] && <p className="text-[14px] mt-2 flex gap-2"><Lightbulb size={17} className="text-orange shrink-0 mt-0.5" />{m.fb.improve[0]}</p>}
                </div>
              );
            }
            const ai = m.from === 'ai';
            return (
              <div key={i} className={cx('flex items-end gap-2 animate-fade-up', !ai && 'justify-end')}>
                {ai && <Mascot mood="focused" accessory="headset" size={40} shadow={false} className="shrink-0" />}
                <div className={cx('max-w-[80%] rounded-[18px] px-4 py-3 text-[15px] leading-snug font-medium', ai ? 'bg-brand-50 text-ink rounded-bl-[6px]' : 'bg-brand text-white rounded-br-[6px]')}>
                  {m.tag && <p className="text-[11px] font-semibold text-brand mb-1">{m.tag}</p>}
                  {m.text}
                </div>
                {!ai && <Avatar initials={user.initials} size={32} />}
              </div>
            );
          })}
          {typing && (
            <div className="flex items-end gap-2"><Mascot mood="thinking" size={40} shadow={false} /><div className="rounded-[18px] px-4 py-3 bg-brand-50"><Typing /></div></div>
          )}
          {finished && (
            <div className="text-center py-4 animate-pop">
              <div className="flex justify-center"><Mascot mood="excited" pose="cheer" accessory="crown" size={130} animate="hop" /></div>
              <p className="text-xl font-semibold mt-2">Interview complete!</p>
              <div className="flex items-center justify-center gap-3 mt-2"><Stars score={avg} /><span className="font-semibold tabular-nums">{avg.toFixed(1)}/10</span></div>
              <Button className="mt-5" variant="white" icon={RotateCcw} onClick={() => start(role)}>Practice again</Button>
            </div>
          )}
          <div ref={endRef} />
        </div>
        <div className="p-3 border-t-2 border-line flex items-end gap-2">
          <textarea
            value={draft} disabled={finished} rows={2}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder={finished ? 'Interview finished' : 'Type your answer…'}
            className="flex-1 resize-none outline-none text-[16px] px-3 py-2 rounded-[14px] bg-canvas border-2 border-transparent focus:border-accent"
          />
          <Button size="lg" icon={Send} disabled={!draft.trim() || typing || finished} onClick={send} aria-label="Send" />
        </div>
      </Card>
    </div>
  );
}

/* ================================================================ */
function Decoder({ onBack, onNavigate }) {
  const { addQuests, addXp, progressByKey } = useGame();
  const [text, setText] = useState('');
  const [stage, setStage] = useState('interview');
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState(null);
  const [step, setStep] = useState(0);
  const [added, setAdded] = useState(false);

  const go = async () => {
    setLoading(true); setRes(null); setAdded(false); setStep(0);
    await wait(1300);
    setRes(decodeRejection(text, stage));
    setLoading(false);
    addXp(40, 'Decoded a rejection');
    progressByKey('decode');
  };

  if (!res) {
    return (
      <div className="max-w-[640px] mx-auto">
        <BackLink onBack={onBack} />
        <MascotSays mood={loading ? 'thinking' : 'caring'} accessory="magnifier" size={120}>
          {loading ? 'Reading between the lines…' : <>Got a “no”? Paste the email here. I’ll tell you <b>why</b> and <b>what to fix</b>.</>}
        </MascotSays>
        <div className="flex gap-2 mt-3">
          {[['application', 'CV screen'], ['interview', 'Interview'], ['final', 'Final round']].map(([v, l]) => (
            <button key={v} onClick={() => setStage(v)} className={cx('flex-1 h-11 rounded-[14px] border-2 text-[14px] font-semibold', stage === v ? 'border-grape bg-[#F0ECFF] text-[#5B3FD6]' : 'border-line bg-white text-muted')}>{l}</button>
          ))}
        </div>
        <textarea
          value={text} onChange={(e) => setText(e.target.value)} rows={8}
          placeholder="Paste the rejection email or describe what happened…"
          className="mt-3 w-full rounded-[18px] border border-line bg-white p-4 text-[15px] leading-relaxed outline-none focus:border-grape resize-none"
        />
        <div className="flex items-center justify-between mt-3">
          <button onClick={() => setText(sampleRejection)} className="text-[13px] font-semibold text-grape">Use a sample email</button>
          <Button variant="grape" size="lg" disabled={!text.trim() || loading} onClick={go}>Decode it</Button>
        </div>
      </div>
    );
  }

  const steps = [
    { title: 'Why it happened', color: 'pink', body: <ul className="space-y-3">{res.reasons.slice(0, 3).map((r) => <li key={r} className="flex gap-2.5 text-[15px]"><span className="w-2 h-2 rounded-full bg-pink mt-2 shrink-0" />{r}</li>)}</ul> },
    {
      title: 'Fix your CV', color: 'grape',
      body: (
        <div className="space-y-4">
          {res.cvFixes.slice(0, 2).map((f) => (
            <div key={f.title}>
              <p className="font-semibold text-[15px] mb-2">{f.title}</p>
              <p className="text-[14px] text-muted line-through decoration-danger/50 bg-canvas rounded-[12px] p-3">{f.before}</p>
              <p className="text-[14px] mt-2 bg-success-soft rounded-[12px] p-3 font-medium">{f.after}</p>
            </div>
          ))}
        </div>
      ),
    },
    { title: 'Next steps', color: 'mint', body: <ul className="space-y-3">{res.nextSteps.map((s) => <li key={s.text} className="flex gap-3 items-start text-[15px]"><span className="text-[11px] font-semibold bg-success-soft text-success rounded-full px-2.5 py-1 shrink-0 w-[84px] text-center">{s.when}</span>{s.text}</li>)}</ul> },
  ];
  const s = steps[step];

  return (
    <div className="max-w-[640px] mx-auto">
      <BackLink onBack={() => setRes(null)} label="Decode another" />
      <MascotSays mood="caring" accessory="heart" size={110}>
        <b>{res.verdict}.</b> Let’s turn this into a plan — 3 quick steps.
      </MascotSays>

      <div className="flex gap-2 mt-2">
        {steps.map((st, i) => (
          <button key={st.title} onClick={() => setStep(i)} className={cx('flex-1 h-11 rounded-[14px] text-[13px] font-semibold border-2', i === step ? 'text-white border-transparent' : 'bg-white border-line text-muted')} style={i === step ? { background: PALETTE[st.color].main } : undefined}>
            {i + 1}. {st.title}
          </button>
        ))}
      </div>
      <Card className="p-5 mt-3 animate-fade-up" key={step}>{s.body}</Card>

      <div className="flex gap-2 mt-4">
        {step < 2 ? (
          <Button className="flex-1" size="lg" onClick={() => setStep(step + 1)} iconRight={ArrowRight}>Next</Button>
        ) : added ? (
          <Button className="flex-1" size="lg" variant="white" onClick={() => onNavigate('quests')} iconRight={ArrowRight}>See my quests</Button>
        ) : (
          <Button className="flex-1" size="lg" variant="green" icon={Plus} onClick={() => { addQuests(res.quests); setAdded(true); }}>Add {res.quests.length} quests</Button>
        )}
      </div>
    </div>
  );
}

/* ================================================================ */
function Bank({ onBack }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="max-w-[680px] mx-auto">
      <BackLink onBack={onBack} />
      <MascotSays mood="thinking" accessory="gradcap" size={110}>These come up again and again for your target roles. Tap one for my tip.</MascotSays>
      <div className="mt-3 space-y-3">
        {questionBank.map((q, i) => (
          <Card key={q.q} className="overflow-hidden">
            <button onClick={() => setOpen(open === i ? -1 : i)} className="w-full flex items-center gap-3 p-4 text-left">
              <span className={cx('text-[11px] font-semibold rounded-full px-2.5 py-1 shrink-0', q.frequency === 'Very common' ? 'bg-pink/10 text-pink' : 'bg-canvas text-muted')}>{q.frequency}</span>
              <span className="flex-1 font-bold text-[15px]">{q.q}</span>
              <ChevronDown size={20} strokeWidth={2.6} className={cx('text-muted transition-transform', open === i && 'rotate-180')} />
            </button>
            {open === i && <p className="px-4 pb-4 text-[14px] flex gap-2 animate-fade-up"><Lightbulb size={17} className="text-orange shrink-0 mt-0.5" />{q.tip}</p>}
          </Card>
        ))}
      </div>
    </div>
  );
}

function BackLink({ onBack, label = 'Coach' }) {
  return (
    <button onClick={onBack} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted hover:text-ink mb-2">
      <ArrowLeft size={17} strokeWidth={2.8} /> {label}
    </button>
  );
}

/* ================================================================ */
const MODES = [
  { id: 'interview', title: 'Practice an interview', desc: '5 questions, instant score', color: 'pink', mascot: { mood: 'focused', accessory: 'headset' }, xp: 200 },
  { id: 'decoder', title: 'Why didn’t I get the job?', desc: 'Decode a rejection email', color: 'grape', mascot: { mood: 'thinking', accessory: 'magnifier' }, xp: 40 },
  { id: 'bank', title: 'Common questions', desc: 'Tips for your target roles', color: 'mint', mascot: { mood: 'happy', accessory: 'gradcap' } },
];

export default function Coach({ onNavigate }) {
  const [mode, setMode] = useState(null);
  if (mode === 'interview') return <Interview onBack={() => setMode(null)} />;
  if (mode === 'decoder') return <Decoder onBack={() => setMode(null)} onNavigate={onNavigate} />;
  if (mode === 'bank') return <Bank onBack={() => setMode(null)} />;

  return (
    <div className="max-w-[860px] mx-auto">
      <MascotSays mood="wink" pose="wave" size={120}>I’m your coach! What do you want to work on today?</MascotSays>
      <div className="grid sm:grid-cols-3 gap-4 mt-4">
        {MODES.map((m) => {
          const c = PALETTE[m.color];
          return (
            <button
              key={m.id} onClick={() => setMode(m.id)}
              className="text-left rounded-[24px] p-5 pb-4 text-white flex flex-col min-h-[260px] hover:-translate-y-1 transition-transform"
              style={{ background: c.main, boxShadow: `0 10px 22px -10px ${c.dark}` }}
            >
              <div className="flex-1 flex items-center justify-center"><Mascot {...m.mascot} size={120} shadow={false} /></div>
              <p className="text-[19px] font-semibold leading-tight mt-2">{m.title}</p>
              <p className="text-[14px] font-semibold opacity-90 mt-1">{m.desc}</p>
              {m.xp && <span className="mt-3 self-start inline-flex items-center gap-1 text-[12px] font-semibold bg-white/20 rounded-full px-2.5 py-1">up to +{m.xp} XP</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
