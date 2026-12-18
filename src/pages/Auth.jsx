import { useState } from 'react';
import { Mail, Lock, UserRound, Eye, EyeOff } from 'lucide-react';
import { Logo } from '../components/Layout';
import Mascot from '../components/Mascot';
import { Button } from '../components/ui';

function Field({ icon: Icon, type = 'text', value, onChange, placeholder, right }) {
  return (
    <div className="flex items-center gap-3 h-14 px-4 rounded-[16px] border border-line bg-canvas focus-within:border-brand focus-within:bg-white transition-colors">
      <Icon size={19} strokeWidth={2.4} className="text-muted shrink-0" />
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder}
        className="flex-1 bg-transparent outline-none text-[16px] font-semibold placeholder:text-muted/70 placeholder:font-medium min-w-0" />
      {right}
    </div>
  );
}

export default function Auth({ onRegister, onSignIn }) {
  const [mode, setMode] = useState('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);

  const back = mode === 'login';
  const nova = back
    ? { mood: 'excited', pose: 'cheer', text: <>Welcome back! I missed you. Ready to light up your next star?</> }
    : { mood: 'wink', pose: 'wave', text: <>Hi! I’m <span className="text-brand">Nova</span>. Let’s find your dream job together!</> };

  return (
    <div className="min-h-full grid lg:grid-cols-2 bg-white">
      {/* mascot side */}
      <div className="relative hidden lg:flex flex-col items-center justify-center bg-brand-50 overflow-hidden px-10">
        <svg className="absolute inset-0 w-full h-full" aria-hidden="true">
          <defs><pattern id="astars" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M32 20 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#DCE6FF" /></pattern></defs>
          <rect width="100%" height="100%" fill="url(#astars)" />
        </svg>
        <div className="relative max-w-[420px] w-full">
          <div key={mode} className="relative bg-white border border-line rounded-[24px] px-6 py-5 text-[19px] font-semibold leading-snug shadow-soft animate-pop">
            {nova.text}
            <span className="absolute -bottom-[7px] left-24 w-3 h-3 bg-white border-b border-r border-line rotate-45" />
          </div>
          <div className="flex justify-center mt-4"><Mascot mood={nova.mood} pose={nova.pose} accessory={back ? 'sparkles' : 'none'} size={280} animate="float" /></div>
        </div>
      </div>

      {/* form side */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-[400px]">
          <div className="flex justify-center lg:justify-start"><Logo /></div>
          <div className="lg:hidden flex flex-col items-center mt-6">
            <div key={mode} className="bg-brand-50 rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-center animate-pop">{nova.text}</div>
            <Mascot mood={nova.mood} pose={nova.pose} size={130} animate="float" className="mt-2" />
          </div>
          <h1 className="text-[28px] font-bold tracking-tight mt-6 lg:mt-10 text-center lg:text-left">
            {mode === 'register' ? 'Start your job quest' : 'Sign in'}
          </h1>
          <p className="text-[15px] text-muted mt-1 text-center lg:text-left">
            {mode === 'register' ? 'Signing up takes less than a minute.' : 'Your stars and XP are waiting for you.'}
          </p>

          <form className="space-y-3 mt-7" onSubmit={(e) => { e.preventDefault(); mode === 'register' ? onRegister() : onSignIn(); }}>
            {mode === 'register' && <Field icon={UserRound} value={name} onChange={setName} placeholder="Your name" />}
            <Field icon={Mail} type="email" value={email} onChange={setEmail} placeholder="Email" />
            <Field icon={Lock} type={show ? 'text' : 'password'} value={pw} onChange={setPw} placeholder="Password"
              right={<button type="button" onClick={() => setShow((s) => !s)} className="text-muted" aria-label="Show password">{show ? <EyeOff size={19} /> : <Eye size={19} />}</button>} />
            <div className="pt-2"><Button type="submit" size="lg" className="w-full">{mode === 'register' ? 'Create account' : 'Sign in'}</Button></div>
          </form>

          <p className="text-[14px] text-muted text-center mt-6">
            {mode === 'register' ? 'Already have an account? ' : 'New here? '}
            <button onClick={() => setMode(mode === 'register' ? 'login' : 'register')} className="text-brand font-semibold">
              {mode === 'register' ? 'Sign in' : 'Create account'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
