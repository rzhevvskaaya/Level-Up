import { createPortal } from 'react-dom';
import { Zap } from 'lucide-react';

export const cx = (...c) => c.filter(Boolean).join(' ');

/* Game palette — each colour has a main, a darker "3D edge" and a soft tint */
export const PALETTE = {
  blue: { main: '#0034FF', dark: '#0026BD', soft: '#EAF0FF' },
  grape: { main: '#7C5CFC', dark: '#5B3FD6', soft: '#F0ECFF' },
  pink: { main: '#FF4B91', dark: '#D63574', soft: '#FFEAF2' },
  mint: { main: '#12B76A', dark: '#0C8F52', soft: '#E6F8EF' },
  orange: { main: '#FF9600', dark: '#D97A00', soft: '#FFF2DE' },
  yellow: { main: '#FFC83D', dark: '#E0A100', soft: '#FFF6DC' },
  gray: { main: '#C9D1DE', dark: '#AAB4C3', soft: '#F1F4F9' },
};

export function Card({ className = '', children, as: Tag = 'div', ...props }) {
  return (
    <Tag className={cx('bg-white border border-line rounded-[18px] shadow-soft', className)} {...props}>
      {children}
    </Tag>
  );
}

/* Buttons: soft, rounded, lift slightly on hover */
const BUTTON_VARIANTS = {
  primary: 'bg-brand text-white hover:bg-brand-600 shadow-[0_6px_16px_-6px_rgba(0,52,255,0.55)]',
  yellow: 'bg-xp text-ink hover:brightness-105 shadow-[0_6px_16px_-6px_rgba(224,161,0,0.6)]',
  green: 'bg-mint text-white hover:brightness-105 shadow-[0_6px_16px_-6px_rgba(18,183,106,0.55)]',
  pink: 'bg-pink text-white hover:brightness-105 shadow-[0_6px_16px_-6px_rgba(255,75,145,0.55)]',
  grape: 'bg-grape text-white hover:brightness-105 shadow-[0_6px_16px_-6px_rgba(124,92,252,0.55)]',
  white: 'bg-white text-ink border border-line hover:border-accent hover:bg-canvas',
  soft: 'bg-brand-50 text-brand hover:bg-accent',
  ghost: 'text-muted hover:text-brand hover:bg-brand-50',
};
const BUTTON_SIZES = {
  sm: 'h-9 px-3.5 text-[13px] gap-1.5 rounded-[10px]',
  md: 'h-11 px-5 text-sm gap-2 rounded-[12px]',
  lg: 'h-12 px-6 text-[15px] gap-2 rounded-[14px]',
};

export function Button({ variant = 'primary', size = 'md', icon: Icon, iconRight: IconRight, className = '', children, ...props }) {
  const iconSize = size === 'sm' ? 15 : 18;
  return (
    <button
      className={cx(
        'inline-flex items-center justify-center font-semibold whitespace-nowrap transition-all duration-150 select-none',
        'hover:-translate-y-px active:translate-y-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20',
        'disabled:opacity-45 disabled:shadow-none disabled:translate-y-0',
        BUTTON_VARIANTS[variant], BUTTON_SIZES[size], className
      )}
      {...props}
    >
      {Icon && <Icon size={iconSize} strokeWidth={2.2} />}
      {children}
      {IconRight && <IconRight size={iconSize} strokeWidth={2.2} />}
    </button>
  );
}

const BADGE_TONES = {
  brand: 'bg-brand-50 text-brand',
  xp: 'bg-xp-soft text-xp-ink',
  neutral: 'bg-canvas text-muted border border-line',
  success: 'bg-success-soft text-success',
  danger: 'bg-danger-soft text-danger',
  outline: 'bg-white text-ink border border-line',
  grape: 'bg-[#F0ECFF] text-[#5B3FD6]',
};

export function Badge({ tone = 'neutral', icon: Icon, className = '', children }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap', BADGE_TONES[tone], className)}>
      {Icon && <Icon size={12} strokeWidth={2.5} />}
      {children}
    </span>
  );
}

export function XpChip({ amount, className = '', size = 'sm' }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full bg-xp-soft text-xp-ink font-semibold whitespace-nowrap tabular-nums',
        size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm',
        className
      )}
    >
      <Zap size={size === 'sm' ? 12 : 15} strokeWidth={2.5} className="fill-xp text-xp-ink" />
      {amount} XP
    </span>
  );
}

/* Slim progress bar; optional count shown to the right */
export function ProgressBar({ value, max = 100, color = 'blue', size = 'md', label, className = '' }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const h = size === 'lg' ? 'h-3' : size === 'sm' ? 'h-1.5' : 'h-2';
  const c = PALETTE[color] ?? PALETTE.blue;
  const bar = (
    <div className={cx('relative flex-1 w-full rounded-full bg-[#EDF1F7] overflow-hidden', h, !label && className)}>
      <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${pct > 0 ? Math.max(pct, 4) : 0}%`, background: c.main }} />
    </div>
  );
  if (!label) return bar;
  return (
    <div className={cx('flex items-center gap-2.5', className)}>
      {bar}
      <span className="text-[12px] font-semibold text-muted tabular-nums whitespace-nowrap">{label}</span>
    </div>
  );
}

export function MatchPill({ value }) {
  const c = value >= 90 ? PALETTE.mint : value >= 80 ? PALETTE.blue : PALETTE.orange;
  return (
    <div className="shrink-0 text-center rounded-[14px] px-3 py-2" style={{ background: c.soft, color: c.dark }}>
      <p className="text-xl font-semibold leading-none tabular-nums">{value}%</p>
      <p className="text-[10px] font-bold mt-1">match</p>
    </div>
  );
}

export function CompanyLogo({ name, color, size = 48 }) {
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  return (
    <div
      className="shrink-0 rounded-[14px] flex items-center justify-center font-semibold text-white"
      style={{ width: size, height: size, background: color, boxShadow: `0 6px 14px -6px ${color}`, fontSize: size * 0.34 }}
    >
      {initials}
    </div>
  );
}

export function IconTile({ icon: Icon, color = 'blue', size = 44, solid = false, className = '' }) {
  const c = PALETTE[color] ?? PALETTE.blue;
  return (
    <div
      className={cx('shrink-0 rounded-[14px] flex items-center justify-center', className)}
      style={{
        width: size, height: size,
        background: solid ? c.main : c.soft,
        color: solid ? '#fff' : c.dark,
        boxShadow: solid ? `0 6px 14px -6px ${c.main}` : 'none',
      }}
    >
      <Icon size={Math.round(size * 0.48)} strokeWidth={2.4} />
    </div>
  );
}

export function SectionTitle({ children, action, className = '' }) {
  return (
    <div className={cx('flex items-center justify-between gap-3 mb-3', className)}>
      <h2 className="text-[19px] font-semibold tracking-[-0.01em] text-ink">{children}</h2>
      {action}
    </div>
  );
}

export function Tabs({ tabs, value, onChange, className = '' }) {
  return (
    <div className={cx('inline-flex p-1 bg-white border border-line rounded-[14px] gap-1', className)}>
      {tabs.map((t) => {
        const active = t.value === value;
        const Icon = t.icon;
        return (
          <button
            key={t.value}
            onClick={() => onChange(t.value)}
            className={cx(
              'inline-flex items-center gap-2 h-9 px-4 rounded-[10px] text-[14px] font-semibold transition-all',
              active ? 'bg-brand text-white' : 'text-muted hover:text-ink'
            )}
          >
            {Icon && <Icon size={17} strokeWidth={2.4} />}
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

export function Avatar({ initials, size = 36, className = '' }) {
  return (
    <div
      className={cx('shrink-0 rounded-full bg-grape text-white font-semibold flex items-center justify-center', className)}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials}
    </div>
  );
}

export function Typing() {
  return (
    <span className="inline-flex gap-1 items-center h-4">
      {[0, 1, 2].map((i) => (
        <span key={i} className="w-2 h-2 rounded-full bg-brand/50 animate-bounce" style={{ animationDelay: `${i * 120}ms` }} />
      ))}
    </span>
  );
}

export function Modal({ children, onClose, className = '' }) {
  // portal to <body> so a transformed parent (e.g. a hovering card) can't trap the overlay
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className={cx('relative bg-white rounded-[22px] border border-line shadow-lift w-full max-w-md p-7 animate-pop', className)}>{children}</div>
    </div>
  , document.body);
}
