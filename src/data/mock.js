import {
  Rocket, Brain, Sparkles, Send, Mic, RefreshCw, Compass, Crown,
  FileText, GraduationCap, Users,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Levels & XP                                                        */
/* ------------------------------------------------------------------ */
export const LEVELS = [
  'Rookie Explorer', 'Apprentice', 'Job Scout', 'Pathfinder', 'Contender',
  'Rising Talent', 'Interview Ready', 'Offer Magnet', 'Career Champion', 'Legend',
];

export const LEVEL_REWARDS = {
  5: 'Priority Profile badge — recruiters see you first',
  6: 'Unlocks AI salary negotiation simulator',
  7: 'Unlocks recruiter-view CV preview',
  8: 'Featured talent placement for 7 days',
};

/** XP needed to go from level n to n+1 */
export const xpForLevel = (n) => 400 + 150 * (n - 1);

export function levelFromXp(total) {
  let level = 1;
  let remaining = total;
  while (level < LEVELS.length && remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level);
    level += 1;
  }
  const needed = xpForLevel(level);
  return {
    level,
    title: LEVELS[level - 1],
    nextTitle: LEVELS[level] ?? null,
    current: remaining,
    needed,
    toNext: needed - remaining,
    pct: Math.min(100, (remaining / needed) * 100),
    reward: LEVEL_REWARDS[level + 1] ?? null,
  };
}

/* ------------------------------------------------------------------ */
/*  User                                                               */
/* ------------------------------------------------------------------ */
export const seedUser = {
  name: 'Daniela Reyes',
  firstName: 'Daniela',
  initials: 'DR',
  email: 'daniela.reyes@email.com',
  headline: 'Data Analyst · aspiring Product Analyst',
  location: 'Mexico City · Open to remote',
  xp: 2340,
  yearsExp: 3,
  archetype: 'The Strategist',
  archetypeDesc: 'You thrive on logic, patterns and measurable outcomes — and you like seeing your work move a business.',
  targetRole: 'Product Analyst',
  currentIndustry: 'Retail',
  summary:
    'Data analyst with 3 years of experience building dashboards and reports for retail and logistics teams.',
  skills: [
    { name: 'SQL', level: 4 },
    { name: 'Excel', level: 5 },
    { name: 'Tableau', level: 4 },
    { name: 'Python', level: 3 },
    { name: 'Data storytelling', level: 4 },
    { name: 'A/B testing', level: 2 },
    { name: 'Statistics', level: 3 },
    { name: 'Stakeholder management', level: 3 },
  ],
  experience: [
    {
      role: 'Data Analyst',
      company: 'Mercado Verde',
      industry: 'Retail',
      period: '2023 — Present',
      bullets: [
        'Built weekly sales dashboards in Tableau used by 40+ store managers',
        'Automated inventory reports with Python, saving ~6 hours per week',
      ],
    },
    {
      role: 'Junior BI Analyst',
      company: 'Grupo Alto Logistics',
      industry: 'Logistics',
      period: '2021 — 2023',
      bullets: [
        'Maintained SQL data models for delivery KPIs',
        'Prepared ad-hoc analysis for quarterly business reviews',
      ],
    },
  ],
  education: [
    { degree: 'B.Sc. Industrial Engineering', school: 'Universidad Iberoamericana', period: '2016 — 2021' },
  ],
  languages: ['Spanish (native)', 'English (C1)'],
  preferences: {
    workStyle: { logical: 70, creative: 20, structured: 10 },
    setting: 'Remote',
    team: 'Small team',
    motivation: 'Growth',
    pace: 'Steady with bursts',
    salaryMin: 55000,
  },
  cvChecklist: [
    { label: 'Contact details & links', done: true },
    { label: 'Work experience with dates', done: true },
    { label: 'Skills section', done: true },
    { label: 'Quantified achievements (2 of 6 bullets)', done: false },
    { label: 'Impact-focused summary', done: false },
    { label: 'Portfolio or project link', done: false },
  ],
};

export const seedStats = { applications: 14, interviews: 3, offers: 0, questsDone: 4, profileStrength: 78 };

/* ------------------------------------------------------------------ */
/*  Quests                                                             */
/* ------------------------------------------------------------------ */
export const QUEST_CATEGORIES = {
  Applications: { icon: Send, label: 'Applications', color: 'blue' },
  Profile: { icon: FileText, label: 'Profile', color: 'grape' },
  Interview: { icon: Mic, label: 'Interview', color: 'pink' },
  Skills: { icon: GraduationCap, label: 'Skills', color: 'mint' },
  Network: { icon: Users, label: 'Network', color: 'orange' },
};

/** Applying never earns XP (so nobody spams recruiters). Results do: an interview invite pays this. */
export const INVITE_XP = 100;

/** Today's sparks: three small daily actions. Light all three for a Supernova bonus. */
export const SPARK_BONUS = 60;
export const seedDaily = [
  { id: 'd-xp', title: 'Earn 100 XP', key: 'xp', goal: 100, current: 45, color: 'yellow' },
  { id: 'd-save', title: 'Save 2 jobs you like', key: 'saves', goal: 2, current: 0, color: 'blue' },
  { id: 'd-practice', title: 'Answer 3 interview questions', key: 'practice', goal: 3, current: 0, color: 'pink' },
];

export const seedQuests = [
  {
    id: 'q1', title: 'Land an interview invite', category: 'Applications', type: 'main',
    description: 'Apply only where you’re a strong match. When a company invites you through LEVEL UP, this star lights up by itself.',
    xp: 200, difficulty: 'Hard', status: 'active', due: 'This month',
    progress: { current: 0, total: 1 }, trackKey: 'invite', verify: 'auto', goTo: 'jobs',
    reason: 'Clicking “Apply” is easy — getting invited is what counts. That’s why the XP is here and not on the Apply button.',
  },
  {
    id: 'q2', title: "Rewrite your CV's summary section", category: 'Profile', type: 'main',
    description: 'Lead with impact: one line on who you are, one on what you deliver, one on where you are heading.',
    xp: 120, difficulty: 'Easy', status: 'active', due: 'Today',
    progress: { current: 0, total: 1 }, verify: 'auto', goTo: 'profile',
    reason: 'Your summary describes tasks, not results. It is the first thing recruiters skim, and it currently undersells 3 years of experience.',
  },
  {
    id: 'q3', title: 'Complete a mock interview', category: 'Interview', type: 'main',
    description: 'Run a 5-question Product Analyst mock interview with the AI Coach.',
    xp: 200, difficulty: 'Medium', status: 'available', due: 'This week',
    progress: { current: 0, total: 1 }, trackKey: 'interview', verify: 'auto', goTo: 'coach',
    reason: 'You have 2 interviews in the pipeline. Practising product-sense questions now will raise your confidence before they happen.',
  },
  {
    id: 'q4', title: 'Add metrics to 3 experience bullets', category: 'Profile', type: 'side',
    description: 'Turn responsibilities into outcomes (%, time saved, users reached), then upload the updated CV so Nova can check it.',
    xp: 150, difficulty: 'Easy', status: 'available', due: 'This week',
    progress: { current: 0, total: 1 }, verify: 'proof', proof: 'file',
    reason: 'Only 2 of your 6 bullets include a number. Quantified bullets make your impact easy to compare.',
  },
  {
    id: 'q5', title: 'Finish the SQL window functions mini-course', category: 'Skills', type: 'side',
    description: '4 short lessons on ranking, running totals and cohort queries. Add your certificate link when you finish.',
    xp: 180, difficulty: 'Hard', status: 'available', due: '7 days',
    progress: { current: 0, total: 1 }, verify: 'proof', proof: 'link',
    reason: '62% of your target Product Analyst roles list advanced SQL. This closes your most frequent skill gap.',
  },
  {
    id: 'q6', title: 'Reach out to 2 Product Analysts', category: 'Network', type: 'side',
    description: 'Ask how they moved into product analytics. Add the link to each person’s profile as proof.',
    xp: 80, difficulty: 'Easy', status: 'available', due: 'This week',
    progress: { current: 0, total: 2 }, verify: 'proof', proof: 'link',
    reason: 'Referrals shorten hiring loops. People who made the same switch can tell you which skills mattered most.',
  },
  {
    id: 'q7', title: 'Upload your CV', category: 'Profile', type: 'main', description: 'Let the AI build your profile.',
    xp: 100, difficulty: 'Easy', status: 'done', completedAt: 'Nov 18', progress: { current: 1, total: 1 },
    reason: 'Your CV powers every match score.',
  },
  {
    id: 'q8', title: 'Take the preference quiz', category: 'Profile', type: 'main', description: 'Tell the AI what your dream job feels like.',
    xp: 100, difficulty: 'Easy', status: 'done', completedAt: 'Nov 18', progress: { current: 1, total: 1 },
    reason: 'Preferences tune your matches.',
  },
  {
    id: 'q10', title: 'Set your dream-job filters', category: 'Profile', type: 'side', description: 'Salary, location and team size.',
    xp: 60, difficulty: 'Easy', status: 'done', completedAt: 'Nov 20', progress: { current: 1, total: 1 },
    reason: 'Filters keep your matches relevant.',
  },
  {
    id: 'q9', title: 'Save 5 jobs you like', category: 'Applications', type: 'side', description: 'Build your shortlist.',
    xp: 60, difficulty: 'Easy', status: 'done', completedAt: 'Nov 21', progress: { current: 5, total: 5 },
    reason: 'Saved jobs teach the AI your taste.',
  },
];

/** Corrective quests generated when a quest fails — always easier & more specific. */
export const recoveryTemplates = {
  Applications: {
    title: 'Tailor your CV for one top match', difficulty: 'Easy', xp: 70, total: 1, verify: 'proof', proof: 'file',
    description: 'Pick one job where you’re a 90%+ match, adjust your CV to its key skills and upload it.',
    reason: 'After a setback, one well-tailored application beats many rushed ones.',
  },
  Profile: {
    title: 'Fix one CV bullet and re-upload', difficulty: 'Easy', xp: 60, total: 1, verify: 'proof', proof: 'file',
    description: 'Improve your weakest bullet, then upload the new CV so Nova can see the change.',
    reason: 'One focused improvement is easier to finish than a full rewrite.',
  },
  Interview: {
    title: 'Practise 3 interview answers', difficulty: 'Easy', xp: 90, total: 3, verify: 'auto', goTo: 'coach', trackKey: 'practice',
    description: 'Answer 3 STAR questions in the AI Coach. No time limit, instant feedback.',
    reason: 'Short reps rebuild interview confidence without the pressure of a full mock.',
  },
  Skills: {
    title: 'Finish one 15-minute lesson', difficulty: 'Easy', xp: 50, total: 1, verify: 'proof', proof: 'link',
    description: 'Just the first lesson — add the lesson link when you’re done.',
    reason: 'One small win keeps your momentum going.',
  },
  Network: {
    title: 'Send one connection request', difficulty: 'Easy', xp: 40, total: 1, verify: 'proof', proof: 'link',
    description: 'Use Nova’s draft message, then add the person’s profile link.',
    reason: 'Networking is easier with a ready-made opener.',
  },
};

/** Pool the Quest Master draws from when asked for a new quest. */
export const questPool = [
  {
    title: 'Save 2 Unexpected Matches', category: 'Applications', type: 'side', xp: 80, difficulty: 'Easy',
    description: 'Look at roles in other industries where your skills match 90%+ and save two you’d enjoy.', total: 2, trackKey: 'explore', verify: 'auto', goTo: 'jobs',
    reason: 'Your skills transfer strongly to sports analytics and climate tech — exploring widens your funnel.',
  },
  {
    title: 'Decode your last rejection', category: 'Interview', type: 'side', xp: 90, difficulty: 'Easy',
    description: 'Paste the Lumen Pay email into the Rejection Decoder and review the plan.', total: 1, trackKey: 'decode', verify: 'auto', goTo: 'coach',
    reason: 'Understanding the pattern behind rejections stops it from repeating.',
  },
  {
    title: 'Publish a mini case study', category: 'Skills', type: 'main', xp: 300, difficulty: 'Hard',
    description: 'Write up your inventory-automation project as a 1-page portfolio piece and add the link.', total: 1, verify: 'proof', proof: 'link',
    reason: 'A portfolio link is the biggest missing item on your CV checklist.',
  },
  {
    title: 'Ask for one referral', category: 'Network', type: 'side', xp: 110, difficulty: 'Medium',
    description: 'Ask a contact at a company on your shortlist to refer you. Add their profile link.', total: 1, verify: 'proof', proof: 'link',
    reason: 'You have a 2nd-degree connection at Orbita Mobility, a 91% match.',
  },
];

/* ------------------------------------------------------------------ */
/*  Achievements                                                       */
/* ------------------------------------------------------------------ */
export const seedAchievements = [
  { id: 'first-steps', title: 'First Steps', desc: 'Upload your CV', icon: Rocket, unlocked: true, date: 'Nov 18', rarity: 'Common' },
  { id: 'quiz', title: 'Know Thyself', desc: 'Complete the preference quiz', icon: Brain, unlocked: true, date: 'Nov 18', rarity: 'Common' },
  { id: 'sparks', title: 'Supernova', desc: 'Light all 3 of today’s sparks', icon: Sparkles, unlocked: true, date: 'Dec 7', rarity: 'Rare' },
  { id: 'applicant', title: 'Sharp Shooter', desc: 'Send 3 applications with an 85%+ match', icon: Send, unlocked: true, date: 'Dec 2', rarity: 'Rare' },
  { id: 'interview', title: 'Interview Ready', desc: 'Finish a mock interview', icon: Mic, unlocked: false, rarity: 'Rare' },
  { id: 'comeback', title: 'Comeback Kid', desc: 'Complete a recovery quest', icon: RefreshCw, unlocked: false, rarity: 'Epic' },
  { id: 'explorer', title: 'Explorer', desc: 'Apply to an Unexpected Match', icon: Compass, unlocked: false, rarity: 'Epic' },
  { id: 'offer', title: 'Offer Unlocked', desc: 'Land your first offer', icon: Crown, unlocked: false, rarity: 'Legendary' },
];

export const seedActivity = [
  { id: 'a1', text: 'Applied to Data Analyst at Kite Commerce', xp: 30, time: '2h ago' },
  { id: 'a2', text: 'Spark lit: earn 100 XP', xp: 15, time: 'Today' },
  { id: 'a3', text: 'Quest complete: Save 5 jobs you like', xp: 60, time: 'Yesterday' },
  { id: 'a4', text: 'Achievement unlocked: Supernova', xp: 50, time: '2 days ago' },
];

/* ------------------------------------------------------------------ */
/*  Jobs                                                               */
/* ------------------------------------------------------------------ */
export const jobs = [
  {
    id: 'j1', title: 'Product Analyst', company: 'Lumen Pay', industry: 'Fintech', color: '#0034FF',
    location: 'Remote · LATAM', remote: 'Remote', salary: [62000, 78000], workStyle: 'logical', posted: '1d ago', applicants: 38,
    skills: ['SQL', 'Python', 'A/B testing', 'Tableau', 'Product sense'],
    match: 94, breakdown: { skills: 92, preferences: 97, salary: 95, growth: 90 },
    reasons: ['4 of 5 core skills match your CV', 'Fully remote with a small squad — your top preferences', 'Logical, metrics-driven work aligns with your Strategist profile'],
    gaps: ['Product sense: highlight the store-manager dashboard as a product you owned'],
  },
  {
    id: 'j2', title: 'Data Analyst, Growth', company: 'Orbita Mobility', industry: 'Mobility', color: '#0F9D8A',
    location: 'Mexico City · Hybrid', remote: 'Hybrid', salary: [50000, 64000], workStyle: 'logical', posted: '2d ago', applicants: 54,
    skills: ['SQL', 'Excel', 'Tableau', 'Statistics', 'dbt'],
    match: 91, breakdown: { skills: 95, preferences: 82, salary: 88, growth: 93 },
    reasons: ['Strongest skills overlap of all your matches', 'Growth team = fast learning curve (your #1 motivator)', 'You have a 2nd-degree connection here'],
    gaps: ['dbt is new to you — a 2-hour tutorial closes it'],
  },
  {
    id: 'j3', title: 'Business Intelligence Analyst', company: 'Kite Commerce', industry: 'E-commerce', color: '#7A5AF8',
    location: 'Remote · Americas', remote: 'Remote', salary: [58000, 70000], workStyle: 'structured', posted: '3d ago', applicants: 91,
    skills: ['SQL', 'Tableau', 'Excel', 'Data storytelling'],
    match: 88, breakdown: { skills: 96, preferences: 80, salary: 90, growth: 78 },
    reasons: ['Retail data experience transfers directly to e-commerce', 'All 4 listed skills are on your CV', 'Remote-first culture'],
    gaps: ['More reporting than experimentation — growth may be slower'],
  },
  {
    id: 'j4', title: 'Junior Product Manager', company: 'Northwind Health', industry: 'Health tech', color: '#E5484D',
    location: 'Remote · Global', remote: 'Remote', salary: [70000, 85000], workStyle: 'creative', posted: '5h ago', applicants: 120,
    skills: ['Stakeholder management', 'Roadmapping', 'SQL', 'User research'],
    match: 79, breakdown: { skills: 70, preferences: 84, salary: 98, growth: 92 },
    reasons: ['Pays above your target range', 'Analytical PMs are in demand at data-heavy health startups'],
    gaps: ['No roadmapping experience yet', 'User research is not on your CV'],
  },
  {
    id: 'j5', title: 'Pricing Analyst', company: 'Atlas Freight', industry: 'Logistics', color: '#F79009',
    location: 'Monterrey · On-site', remote: 'On-site', salary: [45000, 55000], workStyle: 'structured', posted: '1w ago', applicants: 22,
    skills: ['Excel', 'SQL', 'Statistics', 'Forecasting'],
    match: 76, breakdown: { skills: 88, preferences: 52, salary: 70, growth: 68 },
    reasons: ['Your logistics background is a strong signal', 'Low competition: only 22 applicants'],
    gaps: ['On-site role — conflicts with your remote preference'],
  },
  {
    id: 'j6', title: 'Marketing Data Analyst', company: 'Brightloop Media', industry: 'Media', color: '#DD2590',
    location: 'Remote · LATAM', remote: 'Remote', salary: [52000, 66000], workStyle: 'creative', posted: '4d ago', applicants: 67,
    skills: ['SQL', 'Python', 'A/B testing', 'Looker'],
    match: 84, breakdown: { skills: 85, preferences: 86, salary: 84, growth: 82 },
    reasons: ['Blend of analytics and creative campaigns', 'Experimentation focus builds your A/B testing skill'],
    gaps: ['Looker instead of Tableau — concepts transfer easily'],
  },
  /* -------- Unexpected matches: 90%+ skills, different industry -------- */
  {
    id: 'u1', title: 'Performance Data Analyst', company: 'Vértice FC', industry: 'Sports', color: '#12A150', unexpected: true,
    location: 'Guadalajara · Hybrid', remote: 'Hybrid', salary: [48000, 60000], workStyle: 'logical', posted: '2d ago', applicants: 31,
    skills: ['Python', 'SQL', 'Statistics', 'Tableau', 'Data storytelling'],
    match: 92, skillOverlap: 93, breakdown: { skills: 93, preferences: 85, salary: 80, growth: 88 },
    reasons: ['Your dashboards for 40+ managers = match reports for coaches', 'Statistics + Python cover player-load models'],
    gaps: ['Sports domain knowledge — learnable on the job'],
    bridge: 'Store performance → player performance',
  },
  {
    id: 'u2', title: 'Climate Risk Analyst', company: 'Terra Insight', industry: 'Climate tech', color: '#0BA5EC', unexpected: true,
    location: 'Remote · Global', remote: 'Remote', salary: [65000, 80000], workStyle: 'logical', posted: '6d ago', applicants: 44,
    skills: ['Python', 'SQL', 'Statistics', 'Excel', 'Forecasting'],
    match: 89, skillOverlap: 91, breakdown: { skills: 91, preferences: 90, salary: 96, growth: 85 },
    reasons: ['Inventory forecasting ≈ climate scenario modelling', 'High-impact mission with remote setup'],
    gaps: ['Geospatial data basics would help'],
    bridge: 'Supply forecasting → climate scenarios',
  },
  {
    id: 'u3', title: 'Royalties Data Specialist', company: 'Sonora Rights', industry: 'Music', color: '#7A5AF8', unexpected: true,
    location: 'Remote · LATAM', remote: 'Remote', salary: [50000, 62000], workStyle: 'structured', posted: '3d ago', applicants: 19,
    skills: ['SQL', 'Excel', 'Data storytelling', 'Python'],
    match: 87, skillOverlap: 94, breakdown: { skills: 94, preferences: 83, salary: 82, growth: 80 },
    reasons: ['Reconciling millions of streams ≈ reconciling store inventory', 'Very low competition (19 applicants)'],
    gaps: ['Music-industry terms (ISRC, splits) — a 1-day read'],
    bridge: 'Retail reconciliation → streaming royalties',
  },
  {
    id: 'u4', title: 'Game Economy Analyst', company: 'Pixel Harbor Games', industry: 'Gaming', color: '#F04438', unexpected: true,
    location: 'Remote · Americas', remote: 'Remote', salary: [60000, 76000], workStyle: 'creative', posted: '1d ago', applicants: 58,
    skills: ['SQL', 'A/B testing', 'Statistics', 'Python', 'Excel'],
    match: 86, skillOverlap: 90, breakdown: { skills: 90, preferences: 88, salary: 92, growth: 84 },
    reasons: ['Pricing and promotions analysis maps to in-game economies', 'Creative + logical blend you rated highly'],
    gaps: ['Deepen A/B testing — it is your lowest-rated skill'],
    bridge: 'Retail pricing → virtual economies',
  },
];

export const searchSuggestions = [
  'Remote job with logical tasks that pays well',
  'Creative analytics roles in media or gaming',
  'Hybrid data jobs in Mexico City above $55k',
  'Something stable and structured, small team',
];

/* ------------------------------------------------------------------ */
/*  Interview prep                                                     */
/* ------------------------------------------------------------------ */
export const interviewRoles = ['Product Analyst', 'Data Analyst', 'Business Intelligence Analyst'];

export const interviewQuestions = {
  'Product Analyst': [
    { q: 'Tell me about a time your analysis changed a decision someone was about to make.', type: 'Behavioural', keywords: ['decision', 'stakeholder', 'result', 'data'], tip: 'Use STAR. End with the business outcome, ideally with a number.' },
    { q: 'Daily active users dropped 8% week over week. How would you investigate?', type: 'Product sense', keywords: ['segment', 'platform', 'release', 'seasonality', 'funnel', 'tracking'], tip: 'Check data quality first, then segment by platform, geography, cohort and recent releases.' },
    { q: 'How would you design an A/B test for a new checkout button?', type: 'Experimentation', keywords: ['hypothesis', 'metric', 'sample', 'significance', 'control', 'randomiz'], tip: 'State the hypothesis, primary metric, guardrail metrics, sample size and duration.' },
    { q: 'Write, in words, the SQL to find each user’s first purchase date.', type: 'Technical', keywords: ['min', 'group by', 'row_number', 'partition', 'window'], tip: 'MIN() with GROUP BY works; ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at) shows depth.' },
    { q: 'Why do you want to move from retail analytics into product?', type: 'Motivation', keywords: ['product', 'impact', 'user', 'learn', 'growth'], tip: 'Connect your past (data for decisions) to the future (shaping the product). Be specific about the company.' },
  ],
  'Data Analyst': [
    { q: 'Walk me through a dashboard you built end to end.', type: 'Behavioural', keywords: ['users', 'requirements', 'sql', 'tableau', 'adoption'], tip: 'Cover the audience, the question it answers, the data model and how adoption was measured.' },
    { q: 'How do you handle missing or inconsistent data?', type: 'Technical', keywords: ['impute', 'source', 'document', 'validate', 'null'], tip: 'Diagnose the cause first, then choose: fix at source, impute, or exclude — and document it.' },
    { q: 'Explain a p-value to a non-technical manager.', type: 'Communication', keywords: ['chance', 'evidence', 'random', 'confidence'], tip: 'Use an everyday analogy and avoid jargon.' },
    { q: 'Tell me about a time you disagreed with a stakeholder.', type: 'Behavioural', keywords: ['listen', 'data', 'agree', 'result', 'compromise'], tip: 'Show respect, evidence and the outcome — not who “won”.' },
    { q: 'How do you prioritise competing data requests?', type: 'Prioritisation', keywords: ['impact', 'urgency', 'effort', 'communicate'], tip: 'Mention an explicit framework (impact vs. effort) and how you communicate trade-offs.' },
  ],
  'Business Intelligence Analyst': [
    { q: 'What makes a KPI a good KPI?', type: 'Concepts', keywords: ['actionable', 'measurable', 'aligned', 'owner'], tip: 'Actionable, clearly defined, owned by someone and tied to a goal.' },
    { q: 'Describe a time you automated a manual report.', type: 'Behavioural', keywords: ['python', 'hours', 'automat', 'saved'], tip: 'Your inventory automation story is perfect here — quantify the hours saved.' },
    { q: 'How would you model sales data for fast dashboard queries?', type: 'Technical', keywords: ['star schema', 'fact', 'dimension', 'aggregate', 'index'], tip: 'Star schema with fact and dimension tables; pre-aggregate where it helps.' },
    { q: 'A dashboard shows different numbers than finance. What do you do?', type: 'Problem solving', keywords: ['definition', 'reconcile', 'source', 'filter', 'timezone'], tip: 'Align definitions, check filters, time zones and refresh timing, then document the source of truth.' },
    { q: 'Where do you want to be in three years?', type: 'Motivation', keywords: ['grow', 'lead', 'product', 'learn'], tip: 'Show ambition that fits the role’s growth path.' },
  ],
};

export const questionBank = [
  { category: 'Behavioural', frequency: 'Very common', q: 'Tell me about yourself.', tip: 'Present → past → future in 60–90 seconds. End with why this role.' },
  { category: 'Behavioural', frequency: 'Very common', q: 'Describe a project you are proud of.', tip: 'Pick one with measurable impact and your clear ownership.' },
  { category: 'Behavioural', frequency: 'Common', q: 'Tell me about a mistake you made.', tip: 'Own it, show what you changed, and the result of the change.' },
  { category: 'Technical', frequency: 'Very common', q: 'Difference between INNER JOIN and LEFT JOIN?', tip: 'Explain with a concrete example of users and orders.' },
  { category: 'Technical', frequency: 'Common', q: 'How do you calculate retention?', tip: 'Define the cohort, the activity event, and the time window.' },
  { category: 'Product sense', frequency: 'Common', q: 'Which metric would you choose for our product’s success?', tip: 'Tie a North Star metric to user value, then add guardrails.' },
  { category: 'Product sense', frequency: 'Occasional', q: 'How would you size the market for a new feature?', tip: 'Top-down and bottom-up estimates; state your assumptions.' },
];

/* ------------------------------------------------------------------ */
/*  Rejection decoder                                                  */
/* ------------------------------------------------------------------ */
export const sampleRejection = `Hi Daniela,

Thank you for taking the time to interview for the Product Analyst position at Lumen Pay. We were impressed by your background in analytics.

However, after careful consideration, we have decided to move forward with other candidates whose experience more closely matches the needs of the role, particularly around product experimentation and working with cross-functional teams.

We encourage you to apply for future openings.

Best regards,
Talent Team · Lumen Pay`;

/* ------------------------------------------------------------------ */
/*  Onboarding                                                         */
/* ------------------------------------------------------------------ */
export const quizQuestions = [
  {
    id: 'style', question: 'What kind of work makes time fly for you?',
    options: [
      { value: 'structured', label: 'Monotonous & structured', desc: 'Clear routines, predictable tasks, accuracy matters' },
      { value: 'logical', label: 'Logical & analytical', desc: 'Puzzles, numbers, finding patterns and root causes' },
      { value: 'creative', label: 'Creative & open-ended', desc: 'New ideas, design, storytelling, experimenting' },
    ],
  },
  {
    id: 'setting', question: 'Where do you do your best work?',
    options: [
      { value: 'Remote', label: 'Fully remote', desc: 'My own space, flexible hours' },
      { value: 'Hybrid', label: 'Hybrid', desc: 'A mix of focus days and team days' },
      { value: 'On-site', label: 'In the office', desc: 'Energy from being around people' },
    ],
  },
  {
    id: 'team', question: 'Which team size feels right?',
    options: [
      { value: 'Solo', label: 'Mostly solo', desc: 'Deep work, few meetings' },
      { value: 'Small team', label: 'Small squad', desc: '3–8 people, everyone wears many hats' },
      { value: 'Large org', label: 'Large organisation', desc: 'Structure, mentors, clear ladders' },
    ],
  },
  {
    id: 'motivation', question: 'What matters most in your next role?',
    options: [
      { value: 'Salary', label: 'Compensation', desc: 'A clear jump in pay' },
      { value: 'Growth', label: 'Growth', desc: 'Learning fast, new skills, promotions' },
      { value: 'Impact', label: 'Impact', desc: 'A mission I believe in' },
      { value: 'Stability', label: 'Stability', desc: 'Security and work–life balance' },
    ],
  },
];

export const parsedCvSample = {
  name: 'Daniela Reyes',
  title: 'Data Analyst',
  location: 'Mexico City, MX',
  years: 3,
  education: 'B.Sc. Industrial Engineering — Universidad Iberoamericana',
  skills: ['SQL', 'Excel', 'Tableau', 'Python', 'Statistics', 'A/B testing', 'Data storytelling', 'Stakeholder management'],
  roles: ['Data Analyst · Mercado Verde', 'Junior BI Analyst · Grupo Alto Logistics'],
};
