import { createContext, useContext, useRef, useState, useCallback } from 'react';
import {
  seedUser, seedQuests, seedAchievements, seedActivity, seedStats,
  recoveryTemplates, questPool, levelFromXp, seedDaily, SPARK_BONUS, INVITE_XP, jobs,
} from '../data/mock';

const GameContext = createContext(null);
export const useGame = () => useContext(GameContext);

let uid = 100;
const nextId = (prefix) => `${prefix}${++uid}`;

export function GameProvider({ children }) {
  const [user, setUser] = useState(seedUser);
  const [xp, setXp] = useState(seedUser.xp);
  const xpRef = useRef(seedUser.xp);
  const [quests, setQuests] = useState(seedQuests);
  const questsRef = useRef(seedQuests);
  const [achievements, setAchievements] = useState(seedAchievements);
  const [activity, setActivity] = useState(seedActivity);
  const [stats, setStats] = useState(seedStats);
  const [applied, setApplied] = useState(['j3']);
  const [saved, setSaved] = useState(['j1', 'u2']);
  const [toasts, setToasts] = useState([]);
  const [levelUp, setLevelUp] = useState(null);
  const [daily, setDaily] = useState(seedDaily);
  const [sparkBonus, setSparkBonus] = useState(false);

  const bumpDaily = useCallback((key, n = 1) => {
    setDaily((list) => list.map((d) => (d.key === key ? { ...d, current: Math.min(d.goal, d.current + n) } : d)));
  }, []);

  // keep a ref in sync so chained actions (progress → complete) see fresh data
  const commitQuests = useCallback((updater) => {
    questsRef.current = updater(questsRef.current);
    setQuests(questsRef.current);
  }, []);

  /* ---------------- feedback ---------------- */
  const toast = useCallback((t) => {
    const id = nextId('t');
    setToasts((list) => [...list, { id, ...t }]);
    setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), 3800);
  }, []);
  const dismissToast = (id) => setToasts((list) => list.filter((x) => x.id !== id));

  const addXp = useCallback((amount, reason) => {
    const before = levelFromXp(xpRef.current);
    xpRef.current += amount;
    const after = levelFromXp(xpRef.current);
    setXp(xpRef.current);
    bumpDaily('xp', amount);
    setActivity((a) => [{ id: nextId('a'), text: reason, xp: amount, time: 'Just now' }, ...a].slice(0, 10));
    toast({ kind: 'xp', title: `+${amount} XP`, message: reason });
    if (after.level > before.level) setTimeout(() => setLevelUp(after), 700);
  }, [toast, bumpDaily]);

  const achRef = useRef(seedAchievements);
  const unlockAchievement = useCallback((id) => {
    const a = achRef.current.find((x) => x.id === id);
    if (!a || a.unlocked) return;
    achRef.current = achRef.current.map((x) => (x.id === id ? { ...x, unlocked: true, date: 'Today', fresh: true } : x));
    setAchievements(achRef.current);
    setTimeout(() => toast({ kind: 'achievement', title: 'Achievement unlocked', message: a.title }), 300);
  }, [toast]);

  /* ---------------- quests ---------------- */
  const startQuest = (id) =>
    commitQuests((qs) => qs.map((q) => (q.id === id ? { ...q, status: 'active', isNew: false } : q)));

  const resetQuest = (id) =>
    commitQuests((qs) => qs.map((q) => (q.id === id && q.status !== 'done' ? { ...q, status: 'available' } : q)));

  const completeQuest = (id) => {
    const q = questsRef.current.find((x) => x.id === id);
    if (!q || q.status === 'done') return;
    commitQuests((qs) =>
      qs.map((x) =>
        x.id === id
          ? { ...x, status: 'done', isNew: false, completedAt: 'Today', progress: { ...x.progress, current: x.progress.total } }
          : x
      )
    );
    addXp(q.xp, `Quest complete: ${q.title}`);
    setStats((s) => ({ ...s, questsDone: s.questsDone + 1 }));
    if (q.type === 'recovery') unlockAchievement('comeback');
    if (q.trackKey === 'interview') unlockAchievement('interview');
  };

  const progressQuest = (id, step = 1) => {
    const q = questsRef.current.find((x) => x.id === id);
    if (!q || q.status === 'done') return;
    const current = Math.min(q.progress.total, q.progress.current + step);
    if (current >= q.progress.total) return completeQuest(id);
    commitQuests((qs) => qs.map((x) => (x.id === id ? { ...x, status: 'active', progress: { ...x.progress, current } } : x)));
    toast({ kind: 'progress', title: 'Quest progress', message: `${q.title} · ${current}/${q.progress.total}` });
  };

  const progressByKey = (key) => {
    const q = questsRef.current.find((x) => x.trackKey === key && x.status !== 'done' && x.status !== 'failed');
    if (q) progressQuest(q.id);
  };

  /** Failing never ends the game — it spawns an easier, corrective quest. */
  const failQuest = (id, why) => {
    const q = questsRef.current.find((x) => x.id === id);
    if (!q) return null;
    const t = recoveryTemplates[q.category];
    const recovery = {
      id: nextId('q'), title: t.title, category: q.category, type: 'recovery', parentId: q.id,
      description: t.description, xp: t.xp, difficulty: t.difficulty, status: 'available', due: '2 days',
      progress: { current: 0, total: t.total }, reason: `${t.reason} Generated after “${q.title}” (${why ?? 'setback'}).`,
      trackKey: t.trackKey ?? q.trackKey, verify: t.verify, goTo: t.goTo, proof: t.proof, isNew: true,
    };
    commitQuests((qs) => [recovery, ...qs.map((x) => (x.id === id ? { ...x, status: 'failed', failedWhy: why, recoveryId: recovery.id } : x))]);
    addXp(25, 'Resilience bonus — setbacks are part of the game');
    setTimeout(() => toast({ kind: 'recovery', title: 'Recovery quest generated', message: recovery.title }), 250);
    return recovery;
  };

  /** Proof for quests that happen outside the app (a link or a file). Nova "checks" it, then progress counts. */
  const submitProof = (id) => {
    const q = questsRef.current.find((x) => x.id === id);
    if (!q) return;
    if (q.status === 'available') startQuest(id);
    progressQuest(id, 1);
  };

  const generateQuest = () => {
    const titles = new Set(questsRef.current.map((q) => q.title));
    const pick = questPool.find((p) => !titles.has(p.title)) ?? questPool[Math.floor(Math.random() * questPool.length)];
    const quest = {
      id: nextId('q'), ...pick, status: 'available', due: 'This week',
      progress: { current: 0, total: pick.total }, isNew: true,
      title: titles.has(pick.title) ? `${pick.title} (bonus)` : pick.title,
    };
    commitQuests((qs) => [quest, ...qs]);
    return quest;
  };

  const addQuests = (list) => {
    const created = list.map((p) => ({
      id: nextId('q'), type: 'recovery', status: 'available', due: 'This week', isNew: true,
      reason: 'Generated by the Rejection Decoder to correct the gaps it found.',
      ...p, progress: { current: 0, total: p.total ?? 1 },
    }));
    commitQuests((qs) => [...created, ...qs]);
    toast({ kind: 'recovery', title: `${created.length} corrective quests added`, message: 'Find them on your Quest Board' });
  };

  /* ---------------- jobs ---------------- */
  /* Applying earns no XP. Results do: an interview invite gives INVITE_XP.
     DEMO ONLY: a 90%+ match "invites" you a few seconds after you apply, to show the flow. */
  const applyToJob = (job) => {
    if (applied.includes(job.id)) return;
    setApplied((a) => [...a, job.id]);
    setStats((s) => ({ ...s, applications: s.applications + 1 }));
    toast({ kind: 'progress', title: 'Application sent', message: `${job.title} at ${job.company} · good luck!` });
    if (job.unexpected) unlockAchievement('explorer');
    if (job.match >= 90) {
      setTimeout(() => {
        setStats((s) => ({ ...s, interviews: s.interviews + 1 }));
        addXp(INVITE_XP, `Interview invite from ${job.company}!`);
        progressByKey('invite');
      }, 3500);
    }
  };
  const toggleSave = (id) => {
    const adding = !saved.includes(id);
    setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
    if (adding) {
      bumpDaily('saves');
      if (jobs.find((j) => j.id === id)?.unexpected) progressByKey('explore');
    }
  };

  /* ---------------- profile ---------------- */
  const completeOnboarding = (profile, prefs) => {
    setUser((u) => ({ ...u, ...profile, preferences: { ...u.preferences, ...prefs } }));
    addXp(200, 'Onboarding complete — your journey begins');
    unlockAchievement('first-steps');
    unlockAchievement('quiz');
  };

  const updateSummary = (summary) => {
    setUser((u) => ({
      ...u, summary,
      cvChecklist: u.cvChecklist.map((c) => (c.label === 'Impact-focused summary' ? { ...c, done: true } : c)),
    }));
    setStats((s) => ({ ...s, profileStrength: Math.min(100, s.profileStrength + 8) }));
    const q = questsRef.current.find((x) => x.id === 'q2');
    if (q && q.status !== 'done') completeQuest('q2');
  };

  const claimSparkBonus = () => {
    if (sparkBonus || daily.some((d) => d.current < d.goal)) return;
    setSparkBonus(true);
    addXp(SPARK_BONUS, 'Supernova! All sparks lit today');
  };

  const level = levelFromXp(xp);

  const value = {
    user, xp, level, quests, achievements, activity, stats, applied, saved, toasts, levelUp,
    addXp, toast, dismissToast, unlockAchievement, setLevelUp,
    startQuest, resetQuest, completeQuest, progressQuest, progressByKey, failQuest, generateQuest, addQuests, submitProof,
    applyToJob, toggleSave, completeOnboarding, updateSummary, setStats,
    daily, bumpDaily, sparkBonus, claimSparkBonus,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
