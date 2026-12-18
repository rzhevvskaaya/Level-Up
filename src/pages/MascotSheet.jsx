import Mascot from '../components/Mascot';
import { Logo } from '../components/Layout';

const MOODS = [
  ['happy', 'Happy', 'Default greeting'],
  ['wink', 'Wink', 'Signature look, logo'],
  ['excited', 'Excited', 'Quest complete, level up'],
  ['thinking', 'Thinking', 'AI is working'],
  ['caring', 'Caring', 'After a rejection'],
  ['sad', 'Sad', 'Streak lost'],
  ['cool', 'Cool', 'Profile, big wins'],
  ['focused', 'Focused', 'Interview practice'],
  ['surprised', 'Surprised', 'Unexpected matches'],
  ['sleepy', 'Sleepy', 'Come-back reminder'],
];

const LOOKS = [
  { mood: 'wink', pose: 'wave', accessory: 'none', name: 'Hello Nova', use: 'Sign-up, home greeting' },
  { mood: 'excited', pose: 'cheer', accessory: 'crown', name: 'Champion', use: 'Level up, interview done' },
  { mood: 'focused', pose: 'idle', accessory: 'headset', name: 'Interviewer', use: 'Mock interview' },
  { mood: 'thinking', pose: 'idle', accessory: 'magnifier', name: 'Detective', use: 'Job search, rejection decoder' },
  { mood: 'caring', pose: 'idle', accessory: 'heart', name: 'Supporter', use: 'Failed quest, rejections' },
  { mood: 'happy', pose: 'idle', accessory: 'gradcap', name: 'Teacher', use: 'Question bank, skill quests' },
  { mood: 'excited', pose: 'wave', accessory: 'flag', name: 'Quest guide', use: 'Quest board' },
  { mood: 'cool', pose: 'shrug', accessory: 'briefcase', name: 'Hired!', use: 'Offer received' },
  { mood: 'excited', pose: 'cheer', accessory: 'sparkles', name: 'Party', use: 'Chests, achievements' },
];

export default function MascotSheet() {
  return (
    <div className="min-h-full bg-white">
      <div className="max-w-[1100px] mx-auto px-6 py-10">
        <Logo />
        <h1 className="text-[34px] font-bold tracking-tight mt-8">Meet Nova</h1>
        <p className="text-[16px] text-muted font-semibold mt-1 max-w-xl">The LEVEL UP career buddy. One character, ten moods and nine looks — each tied to a moment in the job hunt.</p>

        <h2 className="text-[20px] font-semibold mt-10 mb-4">Moods</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {MOODS.map(([m, name, use]) => (
            <div key={m} className="rounded-[20px] border border-line p-4 text-center">
              <div className="flex justify-center"><Mascot mood={m} size={120} /></div>
              <p className="font-semibold mt-1">{name}</p>
              <p className="text-[12px] text-muted font-semibold">{use}</p>
            </div>
          ))}
        </div>

        <h2 className="text-[20px] font-semibold mt-10 mb-4">Looks</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {LOOKS.map((l) => (
            <div key={l.name} className="rounded-[20px] border border-line bg-brand-50/40 p-5 text-center">
              <div className="flex justify-center h-[170px] items-end"><Mascot mood={l.mood} pose={l.pose} accessory={l.accessory} size={150} /></div>
              <p className="font-semibold mt-2">{l.name}</p>
              <p className="text-[12px] text-muted font-semibold">{l.use}</p>
            </div>
          ))}
        </div>

        <a href="#" className="inline-block mt-10 text-[14px] font-semibold text-brand">← Back to the app</a>
      </div>
    </div>
  );
}
