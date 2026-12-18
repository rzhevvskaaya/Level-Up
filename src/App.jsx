import { useEffect, useState } from 'react';
import { GameProvider } from './state/GameContext';
import Layout from './components/Layout';
import { Toasts, LevelUpModal } from './components/Feedback';
import Auth from './pages/Auth';
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import Quests from './pages/Quests';
import Jobs from './pages/Jobs';
import Coach from './pages/Coach';
import Profile from './pages/Profile';
import MascotSheet from './pages/MascotSheet';

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash.slice(1));
  useEffect(() => {
    const on = () => setHash(window.location.hash.slice(1));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
}

function Shell() {
  const [stage, setStage] = useState('auth'); // auth → onboarding → app
  const [page, setPage] = useState('home');
  const [navKey, setNavKey] = useState(0); // re-clicking a tab resets that page
  const hash = useHash();

  const navigate = (p) => {
    setPage(p);
    setNavKey((k) => k + 1);
    window.scrollTo({ top: 0 });
  };

  if (hash === 'mascots') return <MascotSheet />;
  if (stage === 'auth') return <Auth onRegister={() => setStage('onboarding')} onSignIn={() => setStage('app')} />;
  if (stage === 'onboarding') {
    return <Onboarding onDone={() => { setPage('home'); setStage('app'); }} onExit={() => setStage('app')} />;
  }

  const logout = () => setStage('auth');
  const pages = {
    home: <Home onNavigate={navigate} />,
    quests: <Quests onNavigate={navigate} />,
    jobs: <Jobs onNavigate={navigate} />,
    coach: <Coach onNavigate={navigate} />,
    profile: <Profile onNavigate={navigate} onLogout={logout} onRetakeOnboarding={() => setStage('onboarding')} />,
  };

  return (
    <Layout page={page} onNavigate={navigate} onLogout={logout}>
      <div key={navKey}>{pages[page]}</div>
    </Layout>
  );
}

export default function App() {
  return (
    <GameProvider>
      <Shell />
      <Toasts />
      <LevelUpModal />
    </GameProvider>
  );
}
