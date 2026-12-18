import { useEffect, useRef, useState } from 'react';
import { Sparkles, Swords, Briefcase, Star, Bell, LogOut, Settings, UserRound, Zap, ChevronDown } from 'lucide-react';
import { useGame } from '../state/GameContext';
import { StarMark } from './Mascot';
import { Avatar, cx } from './ui';

export const NAV = [
  { id: 'home', label: 'Journey', icon: Sparkles },
  { id: 'quests', label: 'Quests', icon: Swords },
  { id: 'jobs', label: 'Jobs', icon: Briefcase },
  { id: 'coach', label: 'Coach', icon: Star },
];

export function Logo({ compact = false, size = 38 }) {
  return (
    <div className="flex items-center gap-2.5">
      <StarMark size={size} />
      {!compact && (
        <span className="text-[17px] font-bold tracking-[0.12em] text-ink leading-none">
          LEVEL<span className="text-brand"> UP</span>
        </span>
      )}
    </div>
  );
}

/* Circular level badge: the ring fills with XP toward the next level */
export function LevelRing({ size = 40 }) {
  const { level } = useGame();
  const r = 17;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 40 40" width={size} height={size} className="-rotate-90">
        <circle cx="20" cy="20" r={r} fill="#fff" stroke="#EAF0FF" strokeWidth="4" />
        <circle cx="20" cy="20" r={r} fill="none" stroke="#0034FF" strokeWidth="4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - level.pct / 100)} style={{ transition: 'stroke-dashoffset .8s ease-out' }} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[14px] font-bold text-brand tabular-nums">{level.level}</span>
    </div>
  );
}

function ProfileMenu({ onNavigate, onLogout }) {
  const { user } = useGame();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1.5 pl-1" aria-label="Open profile menu">
        <Avatar initials={user.initials} size={40} />
        <ChevronDown size={16} className="text-muted hidden sm:block" />
      </button>
      {open && (
        <div className="absolute right-0 mt-3 w-60 bg-white border border-line rounded-[16px] p-2 animate-pop z-40 shadow-lift">
          <div className="px-3 py-2.5 mb-1">
            <p className="text-sm font-semibold">{user.name}</p>
            <p className="text-xs text-muted">{user.email}</p>
          </div>
          {[
            { label: 'My profile', icon: UserRound, act: () => onNavigate('profile') },
            { label: 'Settings', icon: Settings, act: () => {} },
            { label: 'Log out', icon: LogOut, act: onLogout },
          ].map((m) => (
            <button key={m.label} onClick={() => { setOpen(false); m.act(); }} className="w-full flex items-center gap-3 px-3 h-10 rounded-[10px] text-sm font-medium text-ink hover:bg-canvas">
              <m.icon size={17} className="text-muted" /> {m.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TopBar({ onNavigate, onLogout }) {
  const { xp, level } = useGame();
  return (
    <header className="h-[72px] sticky top-0 z-30 bg-canvas/85 backdrop-blur-md">
      <div className="h-full px-4 md:px-8 flex items-center gap-3 max-w-[1180px] mx-auto">
        <div className="lg:hidden"><Logo compact size={36} /></div>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5 h-11 pl-1.5 pr-3.5 rounded-full bg-white border border-line" title={`${level.toNext} XP to level ${level.level + 1}`}>
            <LevelRing size={34} />
            <div className="leading-tight">
              <p className="text-[12px] text-muted font-medium hidden sm:block">{level.title}</p>
              <p className="text-[13px] font-semibold tabular-nums flex items-center gap-1">
                <Zap size={13} className="fill-xp text-xp-ink" /> {xp.toLocaleString()} XP
              </p>
            </div>
          </div>
          <button className="relative w-11 h-11 rounded-full bg-white border border-line flex items-center justify-center text-muted hover:text-ink" aria-label="Notifications">
            <Bell size={19} />
            <span className="absolute top-2.5 right-3 w-2 h-2 rounded-full bg-pink" />
          </button>
          <ProfileMenu onNavigate={onNavigate} onLogout={onLogout} />
        </div>
      </div>
    </header>
  );
}

export default function Layout({ page, onNavigate, onLogout, children }) {
  const { quests } = useGame();
  const openCount = quests.filter((q) => q.status === 'active' || q.status === 'available').length;
  return (
    <div className="min-h-full">
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-[232px] bg-white border-r border-line flex-col px-4">
        <div className="h-[80px] flex items-center px-2"><Logo /></div>
        <nav className="space-y-1 mt-2">
          {NAV.map((item) => {
            const active = page === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id} onClick={() => onNavigate(item.id)}
                className={cx(
                  'w-full flex items-center gap-3 h-11 px-3.5 rounded-[12px] text-[15px] font-medium transition-colors',
                  active ? 'bg-brand text-white shadow-[0_8px_18px_-8px_rgba(0,52,255,0.6)]' : 'text-muted hover:text-ink hover:bg-canvas'
                )}
              >
                <Icon size={19} strokeWidth={2.1} className={item.id === 'coach' && active ? 'fill-current' : ''} />
                {item.label}
                {item.id === 'quests' && openCount > 0 && (
                  <span className={cx('ml-auto text-[12px] font-semibold rounded-full px-2 py-0.5 tabular-nums', active ? 'bg-white/20' : 'bg-brand-50 text-brand')}>{openCount}</span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="lg:pl-[232px] pb-24 lg:pb-0">
        <TopBar onNavigate={onNavigate} onLogout={onLogout} />
        <main key={page} className="px-4 md:px-8 pt-2 pb-10 max-w-[1180px] mx-auto animate-fade-up">{children}</main>
      </div>

      <nav className="lg:hidden fixed bottom-3 inset-x-3 z-30 bg-white/95 backdrop-blur border border-line rounded-[20px] shadow-lift h-[66px] px-2 flex items-center justify-around">
        {NAV.map((item) => {
          const active = page === item.id;
          const Icon = item.icon;
          return (
            <button key={item.id} onClick={() => onNavigate(item.id)} className={cx('flex flex-col items-center justify-center gap-0.5 w-[72px] h-[52px] rounded-[14px]', active ? 'bg-brand text-white' : 'text-muted')}>
              <Icon size={20} strokeWidth={2.1} className={item.id === 'coach' && active ? 'fill-current' : ''} />
              <span className="text-[11px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
