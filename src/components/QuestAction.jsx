import { useRef, useState } from 'react';
import { ArrowRight, Paperclip, Link2, Upload, ShieldCheck, X, FileCheck } from 'lucide-react';
import { useGame } from '../state/GameContext';
import { wait } from '../lib/ai';
import Mascot from './Mascot';
import { Button, Modal } from './ui';

const PLACE = { jobs: 'Find jobs', coach: 'Open Coach', profile: 'Open profile' };

/** Proof for quests done outside LEVEL UP: a link or a file Nova can check. */
function ProofModal({ quest, onClose }) {
  const { submitProof } = useGame();
  const [link, setLink] = useState('');
  const [file, setFile] = useState(null);
  const [checking, setChecking] = useState(false);
  const input = useRef(null);
  const isFile = quest.proof === 'file';
  const valid = isFile ? !!file : /^https?:\/\/\S+\.\S+/.test(link.trim());

  const send = async () => {
    setChecking(true);
    await wait(900);
    submitProof(quest.id);
    onClose();
  };

  return (
    <Modal onClose={onClose}>
      <button onClick={onClose} className="absolute top-4 right-4 p-1.5 text-muted hover:text-ink" aria-label="Close"><X size={20} /></button>
      <div className="flex justify-center"><Mascot mood={checking ? 'thinking' : 'happy'} accessory="magnifier" size={110} animate="float" /></div>
      <h3 className="text-xl font-semibold text-center mt-1">{checking ? 'Nova is checking…' : 'Show Nova your progress'}</h3>
      <p className="text-[14px] text-muted text-center mt-1">
        “{quest.title}” happens outside LEVEL UP, so XP is unlocked with proof
        {quest.progress.total > 1 ? ` (${quest.progress.current + 1} of ${quest.progress.total})` : ''}.
      </p>

      {isFile ? (
        <>
          <button onClick={() => input.current?.click()} className="mt-5 w-full rounded-[14px] border-2 border-dashed border-accent bg-brand-50/50 p-5 flex items-center gap-3 text-left hover:bg-brand-50">
            {file ? <FileCheck size={22} className="text-success shrink-0" /> : <Upload size={22} className="text-brand shrink-0" />}
            <span className="text-[14px] font-medium truncate">{file ? file : 'Upload a file (CV, screenshot or certificate)'}</span>
          </button>
          <input ref={input} type="file" className="hidden" onChange={(e) => e.target.files[0] && setFile(e.target.files[0].name)} />
        </>
      ) : (
        <div className="mt-5 flex items-center gap-2 h-12 px-3.5 rounded-[12px] border border-line focus-within:border-brand">
          <Link2 size={18} className="text-muted shrink-0" />
          <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://…" aria-label="Proof link" className="flex-1 outline-none text-[15px] bg-transparent min-w-0" />
        </div>
      )}
      <p className="text-[12px] text-muted mt-2 flex items-center gap-1.5"><ShieldCheck size={14} /> Only Nova sees this. It’s never shared with employers.</p>
      <Button className="w-full mt-5" size="lg" disabled={!valid || checking} onClick={send}>{checking ? 'Checking…' : 'Send to Nova'}</Button>
    </Modal>
  );
}

/**
 * The only ways a quest moves forward:
 *  - auto:  LEVEL UP tracks it when you do it in the app (apply, interview, edit your CV…)
 *  - proof: things done elsewhere need a link or a file
 * There is no "mark as done" button, so XP can't be claimed for nothing.
 */
export default function QuestAction({ quest, onNavigate, size = 'md', className = '' }) {
  const { startQuest } = useGame();
  const [proofOpen, setProofOpen] = useState(false);
  if (quest.status === 'done') return null;

  if (quest.verify === 'proof') {
    return (
      <>
        <Button size={size} className={className} icon={Paperclip} onClick={() => setProofOpen(true)}>Add proof</Button>
        {proofOpen && <ProofModal quest={quest} onClose={() => setProofOpen(false)} />}
      </>
    );
  }
  return (
    <Button size={size} className={className} iconRight={ArrowRight} onClick={() => { startQuest(quest.id); onNavigate?.(quest.goTo ?? 'jobs'); }}>
      {PLACE[quest.goTo] ?? 'Go'}
    </Button>
  );
}

export function VerifyNote({ quest }) {
  if (quest.status === 'done') return null;
  return (
    <span className="inline-flex items-center gap-1 text-[12px] text-muted">
      {quest.verify === 'proof' ? <><Paperclip size={12} /> Needs proof</> : <><ShieldCheck size={12} /> Tracked automatically</>}
    </span>
  );
}
