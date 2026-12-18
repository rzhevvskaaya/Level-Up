import { Zap, Heart, Mic, Sparkles } from 'lucide-react';
import { useGame } from '../state/GameContext';
import { SPARK_BONUS } from '../data/mock';
import { Card, PALETTE, cx } from './ui';

const ICONS = { xp: Zap, saves: Heart, practice: Mic };

/** Four-point spark that fills in as its daily action progresses */
function SparkGlyph({ pct, color, size = 46 }) {
  const lit = pct >= 1;
  const c = PALETTE[color];
  const id = `spark-${color}`;
  const d = 'M24 2 C26 16 32 22 46 24 C32 26 26 32 24 46 C22 32 16 26 2 24 C16 22 22 16 24 2 Z';
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={lit ? 'drop-shadow-[0_0_8px_rgba(255,200,61,0.8)]' : ''}>
      <defs>
        <clipPath id={id}><rect x="0" y={48 - 48 * pct} width="48" height="48" /></clipPath>
      </defs>
      <path d={d} fill="#EDF1F7" />
      <path d={d} fill={lit ? '#FFC83D' : c.main} clipPath={`url(#${id})`} opacity={lit ? 1 : 0.85} />
    </svg>
  );
}

export default function Sparks({ compact = false }) {
  const { daily, sparkBonus, claimSparkBonus } = useGame();
  const litCount = daily.filter((d) => d.current >= d.goal).length;
  const allLit = litCount === daily.length;

  return (
    <Card className="p-5">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[17px] font-semibold">Today’s sparks</p>
        <p className="text-[13px] text-muted font-medium tabular-nums">{litCount} of {daily.length} lit</p>
      </div>
      <div className={cx('mt-4 grid gap-3', compact ? 'grid-cols-1' : 'sm:grid-cols-3')}>
        {daily.map((d) => {
          const pct = Math.min(1, d.current / d.goal);
          const Icon = ICONS[d.key];
          return (
            <div key={d.id} className="flex items-center gap-3 rounded-[14px] bg-canvas p-3">
              <div className="relative shrink-0">
                <SparkGlyph pct={pct} color={d.color} />
                <Icon size={14} strokeWidth={2.4} className="absolute inset-0 m-auto" color={pct >= 1 ? '#8A6100' : '#ffffff'} style={{ opacity: pct > 0.45 ? 1 : 0 }} />
              </div>
              <div className="min-w-0">
                <p className="text-[14px] font-medium leading-snug">{d.title}</p>
                <p className="text-[12px] text-muted tabular-nums">{Math.min(d.current, d.goal)} / {d.goal}</p>
              </div>
            </div>
          );
        })}
      </div>
      <button
        onClick={claimSparkBonus} disabled={!allLit || sparkBonus}
        className={cx(
          'mt-4 w-full h-11 rounded-[12px] text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors',
          sparkBonus ? 'bg-success-soft text-success' : allLit ? 'bg-xp text-ink hover:brightness-105 animate-wiggle' : 'bg-canvas text-muted border border-dashed border-line'
        )}
      >
        <Sparkles size={17} strokeWidth={2.2} />
        {sparkBonus ? `Supernova collected · +${SPARK_BONUS} XP` : allLit ? `Collect Supernova bonus · +${SPARK_BONUS} XP` : `Light all 3 for a Supernova bonus (+${SPARK_BONUS} XP)`}
      </button>
    </Card>
  );
}
