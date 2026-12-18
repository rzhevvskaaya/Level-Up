/**
 * Nova — the LEVEL UP star mascot.
 *
 * <Mascot mood="happy" pose="wave" accessory="headset" size={160} animate="float" />
 *
 * mood:      happy | wink | excited | thinking | caring | sad | cool | focused | surprised | sleepy
 * pose:      idle | wave | cheer | shrug
 * accessory: none | headset | magnifier | crown | gradcap | sparkles | heart | briefcase | flag
 * outfit:    suit | none
 * animate:   none | float | wiggle | hop
 */
import { useId } from 'react';

const NAVY = '#1A2A6C';
const CX = 100;
const CY = 108;
const R = 96;
const r = 50;

/* outer point angles (deg) for each pose: top, rightArm, rightLeg, leftLeg, leftArm */
const POSES = {
  idle: [-90, -18, 54, 126, 198],
  wave: [-88, -12, 54, 126, 222],
  cheer: [-90, -42, 54, 126, 222],
  shrug: [-90, -2, 54, 126, 182],
};

function polar(a, rad) {
  const t = (a * Math.PI) / 180;
  return [CX + rad * Math.cos(t), CY + rad * Math.sin(t)];
}

function starGeometry(angles) {
  const pts = [];
  for (let i = 0; i < 5; i++) {
    const a = angles[i];
    let b = angles[(i + 1) % 5];
    if (b < a) b += 360;
    pts.push({ p: polar(a, R), outer: true, a });
    pts.push({ p: polar((a + b) / 2, r), outer: false, a: (a + b) / 2 });
  }
  let d = '';
  pts.forEach((v, i) => {
    const prev = pts[(i + pts.length - 1) % pts.length].p;
    const next = pts[(i + 1) % pts.length].p;
    const t = v.outer ? 0.3 : 0.24;
    const A = [v.p[0] + (prev[0] - v.p[0]) * t, v.p[1] + (prev[1] - v.p[1]) * t];
    const B = [v.p[0] + (next[0] - v.p[0]) * t, v.p[1] + (next[1] - v.p[1]) * t];
    d += `${i === 0 ? 'M' : 'L'}${A[0].toFixed(1)} ${A[1].toFixed(1)}Q${v.p[0].toFixed(1)} ${v.p[1].toFixed(1)} ${B[0].toFixed(1)} ${B[1].toFixed(1)}`;
  });
  return { d: `${d}Z`, tips: angles.map((a) => polar(a, R)) };
}

const GEOMS = Object.fromEntries(Object.entries(POSES).map(([k, v]) => [k, starGeometry(v)]));

/* ------------------------------------------------------------------ */
/*  Faces                                                              */
/* ------------------------------------------------------------------ */
const FX = CX;
const FY = CY - 12;
const EL = FX - 18;
const ER = FX + 18;

function OpenEye({ x, y = FY, look = [0, 0], big = false }) {
  const rx = big ? 8.5 : 7;
  const ry = big ? 10.5 : 9;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={NAVY} />
      <circle cx={x - 2.2 + look[0]} cy={y - 3.2 + look[1]} r={2.8} fill="#fff" />
      <circle cx={x + 2.6 + look[0] * 0.5} cy={y + 3 + look[1] * 0.5} r={1.2} fill="#fff" opacity="0.8" />
    </g>
  );
}
const Line = (props) => <path fill="none" stroke={NAVY} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" {...props} />;
const HappyEye = ({ x }) => <Line d={`M${x - 7} ${FY + 2} Q${x} ${FY - 8} ${x + 7} ${FY + 2}`} />;
const ClosedEye = ({ x }) => <Line d={`M${x - 7} ${FY} Q${x} ${FY + 6} ${x + 7} ${FY}`} />;

function OpenMouth({ w = 10, h = 13, y = FY + 18, uid = 'm' }) {
  return (
    <g>
      <path d={`M${FX - w} ${y} Q${FX} ${y + h * 1.25} ${FX + w} ${y} Z`} fill="#2B1E55" />
      <clipPath id={`${uid}-mouth`}><path d={`M${FX - w} ${y} Q${FX} ${y + h * 1.25} ${FX + w} ${y} Z`} /></clipPath>
      <ellipse cx={FX} cy={y + h * 0.75} rx={w * 0.6} ry={h * 0.35} fill="#F2877B" clipPath={`url(#${uid}-mouth)`} />
    </g>
  );
}

function Face({ mood, uid }) {
  const cheeks = (
    <g fill="#FFC83D" opacity="0.75">
      <ellipse cx={FX - 33} cy={FY + 14} rx="7.5" ry="4.5" />
      <ellipse cx={FX + 33} cy={FY + 14} rx="7.5" ry="4.5" />
    </g>
  );
  switch (mood) {
    case 'wink':
      return (<g>{cheeks}<OpenEye x={EL} /><Line d={`M${ER + 6} ${FY - 6} L${ER - 4} ${FY} L${ER + 6} ${FY + 6}`} /><OpenMouth uid={uid} /></g>);
    case 'excited':
      return (<g>{cheeks}<HappyEye x={EL} /><HappyEye x={ER} /><OpenMouth uid={uid} w={13} h={16} y={FY + 13} /></g>);
    case 'thinking':
      return (
        <g>{cheeks}
          <OpenEye x={EL} look={[2, -2]} /><OpenEye x={ER} look={[2, -2]} />
          <Line d={`M${ER - 7} ${FY - 16} Q${ER} ${FY - 21} ${ER + 8} ${FY - 17}`} />
          <Line d={`M${FX - 5} ${FY + 21} Q${FX + 3} ${FY + 18} ${FX + 9} ${FY + 20}`} />
        </g>
      );
    case 'caring':
      return (<g>{cheeks}<HappyEye x={EL} /><HappyEye x={ER} /><Line d={`M${FX - 8} ${FY + 18} Q${FX} ${FY + 25} ${FX + 8} ${FY + 18}`} /></g>);
    case 'sad':
      return (
        <g>{cheeks}
          <OpenEye x={EL} look={[0, 1]} /><OpenEye x={ER} look={[0, 1]} />
          <Line d={`M${EL - 8} ${FY - 13} L${EL + 5} ${FY - 17}`} />
          <Line d={`M${ER + 8} ${FY - 13} L${ER - 5} ${FY - 17}`} />
          <Line d={`M${FX - 7} ${FY + 23} Q${FX} ${FY + 17} ${FX + 7} ${FY + 23}`} />
          <path d={`M${ER + 10} ${FY + 4} q3 6 0 8 q-3 -2 0 -8z`} fill="#7FB2FF" />
        </g>
      );
    case 'cool':
      return (
        <g>{cheeks}
          <path d={`M${EL - 14} ${FY - 9} H${ER + 14} V${FY - 5} Q${ER + 12} ${FY + 10} ${ER} ${FY + 9} Q${ER - 10} ${FY + 9} ${FX + 3} ${FY - 3} H${FX - 3} Q${EL + 10} ${FY + 9} ${EL} ${FY + 9} Q${EL - 12} ${FY + 10} ${EL - 14} ${FY - 5} Z`} fill="#141B3D" />
          <path d={`M${EL - 8} ${FY - 5} l6 0`} stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          <path d={`M${ER - 6} ${FY - 5} l6 0`} stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          <Line d={`M${FX - 9} ${FY + 19} Q${FX + 2} ${FY + 27} ${FX + 11} ${FY + 16}`} />
        </g>
      );
    case 'focused':
      return (
        <g>{cheeks}
          <OpenEye x={EL} /><OpenEye x={ER} />
          <Line d={`M${EL - 8} ${FY - 17} L${EL + 6} ${FY - 13}`} />
          <Line d={`M${ER + 8} ${FY - 17} L${ER - 6} ${FY - 13}`} />
          <Line d={`M${FX - 9} ${FY + 17} Q${FX} ${FY + 25} ${FX + 9} ${FY + 17}`} />
        </g>
      );
    case 'surprised':
      return (<g>{cheeks}<OpenEye x={EL} big /><OpenEye x={ER} big /><ellipse cx={FX} cy={FY + 22} rx="6" ry="7.5" fill="#2B1E55" /></g>);
    case 'sleepy':
      return (
        <g>{cheeks}<ClosedEye x={EL} /><ClosedEye x={ER} />
          <ellipse cx={FX} cy={FY + 21} rx="4" ry="4.5" fill="#2B1E55" />
          <text x={CX + 40} y={CY - 58} fontSize="16" fontWeight="800" fill="#7FA0FF" fontFamily="Inter, sans-serif">z</text>
          <text x={CX + 52} y={CY - 72} fontSize="12" fontWeight="800" fill="#AFC3FF" fontFamily="Inter, sans-serif">z</text>
        </g>
      );
    default: // happy
      return (<g>{cheeks}<OpenEye x={EL} /><OpenEye x={ER} /><OpenMouth uid={uid} /></g>);
  }
}

/* ------------------------------------------------------------------ */
/*  Outfit                                                             */
/* ------------------------------------------------------------------ */
function Suit({ uid }) {
  const neckY = CY + 22;
  const hemY = CY + 72;
  return (
    <g clipPath={`url(#${uid}-body)`}>
      <path
        d={`M0 ${neckY + 4} Q${CX} ${neckY - 6} 200 ${neckY + 4} V${hemY} L0 ${hemY} Z`}
        fill={`url(#${uid}-navy)`}
      />
      {/* shirt + lapels */}
      <path d={`M${CX - 13} ${neckY - 2} L${CX + 13} ${neckY - 2} L${CX} ${neckY + 28} Z`} fill="#fff" />
      <path d={`M${CX - 13} ${neckY - 2} L${CX - 30} ${neckY + 2} L${CX - 4} ${neckY + 36} L${CX} ${neckY + 28} Z`} fill="#0F1D57" />
      <path d={`M${CX + 13} ${neckY - 2} L${CX + 30} ${neckY + 2} L${CX + 4} ${neckY + 36} L${CX} ${neckY + 28} Z`} fill="#0F1D57" />
      <circle cx={CX} cy={neckY + 40} r="2.2" fill="#3A5BD9" />
      {/* star pin */}
      <path d={`M${CX + 30} ${neckY + 10} l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z`} fill="#FFC83D" />
    </g>
  );
}

function BowTie({ y = CY + 23 }) {
  return (
    <g>
      <path d={`M${CX} ${y} L${CX - 17} ${y - 9} Q${CX - 21} ${y} ${CX - 17} ${y + 9} Z`} fill="#2F6BFF" />
      <path d={`M${CX} ${y} L${CX + 17} ${y - 9} Q${CX + 21} ${y} ${CX + 17} ${y + 9} Z`} fill="#2F6BFF" />
      <path d={`M${CX - 15} ${y - 5} L${CX - 8} ${y - 2}`} stroke="#8DB0FF" strokeWidth="2" strokeLinecap="round" />
      <rect x={CX - 5} y={y - 5.5} width="10" height="11" rx="3.5" fill="#1F55E8" />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/*  Accessories                                                        */
/* ------------------------------------------------------------------ */
function Accessory({ type, geom }) {
  const top = geom.tips[0];
  const hand = geom.tips[1]; // viewer-right hand
  switch (type) {
    case 'crown':
      return (
        <g transform={`translate(${top[0] - 20} ${top[1] - 24})`}>
          <path d="M2 24 L0 6 L11 14 L20 0 L29 14 L40 6 L38 24 Z" fill="#FFC83D" stroke="#E0A100" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="20" cy="17" r="3" fill="#FF4B91" />
        </g>
      );
    case 'gradcap':
      return (
        <g transform={`translate(${top[0] - 28} ${top[1] - 18})`}>
          <path d="M28 0 L56 11 L28 22 L0 11 Z" fill="#1A2A6C" />
          <path d="M12 16 V26 Q28 33 44 26 V16 L28 22 Z" fill="#24388A" />
          <path d="M50 13 V27" stroke="#FFC83D" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="50" cy="29" r="3" fill="#FFC83D" />
        </g>
      );
    case 'headset':
      return (
        <g>
          <path d={`M${CX - 46} ${FY + 2} Q${CX - 44} ${CY - 92} ${CX} ${CY - 94} Q${CX + 44} ${CY - 92} ${CX + 46} ${FY + 2}`} fill="none" stroke="#1A2A6C" strokeWidth="6" strokeLinecap="round" />
          <rect x={CX - 54} y={FY - 9} width="15" height="22" rx="6" fill="#2F6BFF" />
          <rect x={CX + 39} y={FY - 9} width="15" height="22" rx="6" fill="#2F6BFF" />
          <path d={`M${CX - 46} ${FY + 12} Q${CX - 42} ${FY + 30} ${CX - 16} ${FY + 26}`} fill="none" stroke="#1A2A6C" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx={CX - 14} cy={FY + 26} r="4.5" fill="#1A2A6C" />
        </g>
      );
    case 'magnifier':
      return (
        <g transform={`translate(${hand[0] - 10} ${hand[1] - 40})`}>
          <path d="M18 34 L4 54" stroke="#8B5A2B" strokeWidth="7" strokeLinecap="round" />
          <circle cx="26" cy="20" r="17" fill="#DDEBFF" fillOpacity="0.75" stroke="#1A2A6C" strokeWidth="5" />
          <path d="M18 13 Q22 8 28 9" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'briefcase':
      return (
        <g transform={`translate(${hand[0] - 14} ${hand[1] + 2})`}>
          <rect x="0" y="8" width="38" height="28" rx="5" fill="#8B5A2B" />
          <path d="M12 8 V3 H26 V8" fill="none" stroke="#5E3B19" strokeWidth="3.5" />
          <rect x="0" y="18" width="38" height="3" fill="#5E3B19" />
          <rect x="16" y="16" width="6" height="7" rx="1.5" fill="#FFC83D" />
        </g>
      );
    case 'flag':
      return (
        <g transform={`translate(${hand[0] - 2} ${hand[1] - 62})`}>
          <path d="M4 0 V68" stroke="#1A2A6C" strokeWidth="4" strokeLinecap="round" />
          <path d="M6 2 H38 L30 13 L38 24 H6 Z" fill="#FFC83D" />
        </g>
      );
    case 'heart':
      return (
        <path transform={`translate(${CX + 50} ${CY - 84}) scale(1.1)`} d="M12 21 C-6 9 2 -3 12 5 C22 -3 30 9 12 21 Z" fill="#FF4B91" />
      );
    case 'sparkles':
      return (
        <g fill="#FFC83D">
          <path transform={`translate(${CX + 58} ${CY - 92})`} d="M10 0 L13 7 L20 10 L13 13 L10 20 L7 13 L0 10 L7 7 Z" />
          <path transform={`translate(${CX - 82} ${CY - 70}) scale(0.6)`} d="M10 0 L13 7 L20 10 L13 13 L10 20 L7 13 L0 10 L7 7 Z" />
          <path transform={`translate(${CX + 76} ${CY - 46}) scale(0.45)`} d="M10 0 L13 7 L20 10 L13 13 L10 20 L7 13 L0 10 L7 7 Z" />
        </g>
      );
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ */
export default function Mascot({
  mood = 'happy', pose = 'idle', accessory = 'none', outfit = 'suit', size = 160,
  animate = 'none', ring = false, shadow = true, className = '', title = 'Nova, your career buddy',
}) {
  const uid = useId().replace(/:/g, '');
  const geom = GEOMS[pose] ?? GEOMS.idle;
  const anim = { float: 'animate-float', wiggle: 'animate-wiggle', hop: 'animate-hop' }[animate] ?? '';
  return (
    <svg viewBox="-12 -20 224 236" width={size} height={size * (236 / 224)} className={`${anim} ${className}`} role="img" aria-label={title} style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id={`${uid}-skin`} cx="0.38" cy="0.3" r="0.78">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.5" stopColor="#F1F5FF" />
          <stop offset="1" stopColor="#B7CAFF" />
        </radialGradient>
        <linearGradient id={`${uid}-navy`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2546B8" />
          <stop offset="1" stopColor="#162C7E" />
        </linearGradient>
        <clipPath id={`${uid}-body`}><path d={geom.d} /></clipPath>
        <filter id={`${uid}-blur`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>

      {shadow && <ellipse cx={CX} cy={214} rx="56" ry="7" fill="#0034FF" opacity="0.14" filter={`url(#${uid}-blur)`} />}

      {ring && (
        <path d="M-4 130 Q100 186 206 92" fill="none" stroke="#FFC83D" strokeWidth="5" strokeLinecap="round" opacity="0.9" />
      )}

      <path d={geom.d} fill={`url(#${uid}-skin)`} />
      {/* soft rim light */}
      <path d={geom.d} fill="none" stroke="#C3D2FF" strokeWidth="2.5" />
      {outfit === 'suit' && <Suit uid={uid} />}
      {outfit === 'suit' && <BowTie />}
      <Face mood={mood} uid={uid} />
      {ring && (
        <path d="M206 92 Q214 70 196 66" fill="none" stroke="#2F6BFF" strokeWidth="5" strokeLinecap="round" />
      )}
      <Accessory type={accessory} geom={geom} />
    </svg>
  );
}

/* Small star-face logo mark */
export function StarMark({ size = 40 }) {
  return (
    <div className="rounded-[12px] bg-brand flex items-center justify-center shadow-[0_6px_14px_-6px_rgba(0,52,255,0.7)]" style={{ width: size, height: size }}>
      <svg viewBox="0 0 200 200" width={size * 0.78} height={size * 0.78}>
        <path d={GEOMS.idle.d} fill="#fff" transform="translate(0 -6)" />
        <g transform="translate(0 -6)">
          <ellipse cx={EL} cy={FY} rx="7" ry="9" fill="#0034FF" />
          <path d={`M${ER + 6} ${FY - 6} L${ER - 4} ${FY} L${ER + 6} ${FY + 6}`} fill="none" stroke="#0034FF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M${FX - 11} ${FY + 17} Q${FX} ${FY + 32} ${FX + 11} ${FY + 17} Z`} fill="#0034FF" />
        </g>
      </svg>
    </div>
  );
}

/* Mascot with a speech bubble — the Duolingo-style "Nova says" */
export function MascotSays({ children, mood = 'happy', pose = 'idle', accessory = 'none', size = 110, side = 'left', animate = 'float', className = '' }) {
  return (
    <div className={`flex items-end gap-3 ${side === 'right' ? 'flex-row-reverse' : ''} ${className}`}>
      <Mascot mood={mood} pose={pose} accessory={accessory} size={size} animate={animate} className="shrink-0" />
      <div className={`relative bg-white border border-line rounded-[18px] px-4 py-3 text-[15px] leading-snug text-ink shadow-soft mb-6 animate-pop`}>
        {children}
        <span
          className={`absolute bottom-4 w-3 h-3 bg-white border-line rotate-45 ${side === 'right' ? '-right-[7px] border-t border-r' : '-left-[7px] border-b border-l'}`}
        />
      </div>
    </div>
  );
}
