/**
 * Mock "AI" layer. Every function here is deterministic and runs in the
 * browser so the prototype works offline. Swap each one for a real LLM call
 * (same input/output shape) when wiring up a backend.
 */

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------------ */
/*  Natural-language job search                                        */
/* ------------------------------------------------------------------ */
const INDUSTRY_WORDS = {
  Fintech: /fintech|finance|bank|payments?/,
  'Health tech': /health|medical/,
  Gaming: /gam(e|es|ing)/,
  'Climate tech': /climate|sustainab|green|energy/,
  Sports: /sport|football|soccer/,
  Music: /music|audio/,
  Media: /media|marketing/,
  'E-commerce': /e-?commerce|retail|shop/,
  Logistics: /logistic|freight|supply/,
};

export function parseSearchIntent(query) {
  const q = query.toLowerCase();
  const intent = { remote: null, workStyle: null, salaryMin: null, industries: [], location: null };

  if (/remote|from home|anywhere|wfh/.test(q)) intent.remote = 'Remote';
  else if (/hybrid/.test(q)) intent.remote = 'Hybrid';
  else if (/on-?site|office/.test(q)) intent.remote = 'On-site';

  if (/logic|analytic|numbers|problem|puzzle/.test(q)) intent.workStyle = 'logical';
  else if (/creativ|design|ideas|storytell/.test(q)) intent.workStyle = 'creative';
  else if (/routine|structured|monoton|predictable|stable|calm/.test(q)) intent.workStyle = 'structured';

  const money = q.match(/\$?\s?(\d{2,3})\s?k/);
  if (money) intent.salaryMin = Number(money[1]) * 1000;
  else if (/pays? well|well[- ]paid|high salary|good salary|good pay|money/.test(q)) intent.salaryMin = 65000;

  for (const [name, re] of Object.entries(INDUSTRY_WORDS)) if (re.test(q)) intent.industries.push(name);
  if (/mexico city|cdmx/.test(q)) intent.location = 'Mexico City';

  const chips = [];
  if (intent.remote) chips.push({ key: 'remote', label: intent.remote });
  if (intent.workStyle) chips.push({ key: 'style', label: `${cap(intent.workStyle)} work` });
  if (intent.salaryMin) chips.push({ key: 'salary', label: `≥ $${intent.salaryMin / 1000}k / year` });
  intent.industries.forEach((i) => chips.push({ key: `ind-${i}`, label: i }));
  if (intent.location) chips.push({ key: 'loc', label: intent.location });
  chips.push({ key: 'cv', label: 'Weighted by your CV skills' });

  const parts = [];
  if (intent.remote) parts.push(`${intent.remote.toLowerCase()} roles`);
  else parts.push('roles');
  if (intent.workStyle) parts.push(`with ${intent.workStyle} work`);
  if (intent.industries.length) parts.push(`in ${intent.industries.join(' or ')}`);
  if (intent.location) parts.push(`around ${intent.location}`);
  if (intent.salaryMin) parts.push(`paying at least $${intent.salaryMin / 1000}k`);
  intent.summary = `Looking for ${parts.join(' ')}, ranked by how well they fit your SQL, Tableau and data-storytelling strengths.`;
  intent.chips = chips;
  return intent;
}

export function rankJobs(list, intent) {
  return list
    .map((job) => {
      let score = job.match;
      const notes = [];
      if (intent?.remote) {
        if (job.remote === intent.remote) { score += 3; notes.push(`${job.remote} ✓`); }
        else score -= 14;
      }
      if (intent?.workStyle) {
        if (job.workStyle === intent.workStyle) { score += 3; notes.push(`${cap(job.workStyle)} work ✓`); }
        else score -= 6;
      }
      if (intent?.salaryMin) {
        if (job.salary[1] >= intent.salaryMin) { score += 2; notes.push('Salary ✓'); }
        else score -= 12;
      }
      if (intent?.industries?.length) {
        if (intent.industries.includes(job.industry)) { score += 5; notes.push(`${job.industry} ✓`); }
        else score -= 4;
      }
      if (intent?.location && job.location.includes(intent.location)) { score += 3; notes.push('Location ✓'); }
      return { ...job, score: Math.max(35, Math.min(99, Math.round(score))), intentNotes: notes };
    })
    .sort((a, b) => b.score - a.score);
}

/* ------------------------------------------------------------------ */
/*  Rejection decoder                                                  */
/* ------------------------------------------------------------------ */
const SIGNALS = [
  {
    id: 'fit', re: /(more closely|closely (match|align)|better (fit|match)|other candidates|whose (experience|skills|profile))/i,
    meaning: 'You were compared against people whose CVs mirrored the job description more directly.',
    reason: 'Positioning gap: your CV shows the skills, but not in the language this role uses (experimentation, product, cross-functional).',
    fix: {
      title: 'Mirror the role’s language in your summary',
      before: 'Data analyst with 3 years of experience building dashboards and reports for retail and logistics teams.',
      after: 'Analyst who partners with cross-functional teams to turn data into product decisions — 3 years running analyses, KPI dashboards and experiments that changed how 40+ managers act.',
    },
  },
  {
    id: 'experiment', re: /(experimentation|a\/b|testing|experiments?)/i,
    meaning: 'They named experimentation as a must-have — it is the lowest-rated skill on your profile (2/5).',
    reason: 'Skill gap: A/B testing is listed on your CV but no bullet proves you have run an experiment.',
    fix: {
      title: 'Add one experiment-shaped bullet',
      before: 'Built weekly sales dashboards in Tableau used by 40+ store managers.',
      after: 'Designed a 6-week pilot comparing two shelf layouts across 12 stores; the winning layout lifted category sales 9% and was rolled out chain-wide.',
    },
  },
  {
    id: 'xfn', re: /(cross-functional|collaborat|stakeholder|teams)/i,
    meaning: 'Collaboration across product, design and engineering was a deciding factor.',
    reason: 'Story gap: your interview answers likely focused on what you built, not who you aligned.',
    fix: {
      title: 'Show who you worked with',
      before: 'Prepared ad-hoc analysis for quarterly business reviews.',
      after: 'Partnered with Finance and Operations leads to answer 30+ QBR questions per quarter, cutting prep time by 2 days.',
    },
  },
  {
    id: 'experience', re: /(more experience|years of experience|more senior|seniority|more qualified)/i,
    meaning: 'Seniority filter — they likely wanted 4–5+ years or prior experience in the exact title.',
    reason: 'Level gap: responsibilities are written at a junior level, so 3 years read as less.',
    fix: {
      title: 'Lead bullets with ownership verbs',
      before: 'Maintained SQL data models for delivery KPIs.',
      after: 'Owned the delivery-KPI data model (15 tables) used by 3 regional teams; reduced query time 40%.',
    },
  },
  {
    id: 'technical', re: /(technical|assessment|take-home|case study|exercise|coding)/i,
    meaning: 'The technical stage was the filter.',
    reason: 'Execution gap: the case or test did not show enough depth in the time given.',
    fix: null,
  },
  {
    id: 'timing', re: /(position has been filled|on hold|budget|internal candidate|paused)/i,
    meaning: 'Timing or budget — often not about you at all.',
    reason: 'External factor: the role closed or went internal. Keep the relationship warm.',
    fix: null,
  },
];

export function decodeRejection(text, stage) {
  const hits = SIGNALS.filter((s) => s.re.test(text)).map((s) => {
    const m = text.match(s.re);
    return { ...s, phrase: m ? m[0] : '' };
  });

  const generic = hits.length === 0;
  const reasons = generic
    ? [
        'Template rejection with no specifics — most likely filtered at the CV-screen stage.',
        'Your CV may not contain enough of the job description’s keywords for automated screening.',
      ]
    : hits.map((h) => h.reason);

  if (stage === 'interview' && !hits.some((h) => h.id === 'xfn')) {
    reasons.push('Interview stage: answers may have lacked concrete outcomes. Practise ending every story with a number.');
  }
  if (stage === 'final') {
    reasons.push('Final round: you were close. The decision likely came down to one specific gap, not your overall profile.');
  }

  const cvFixes = hits.filter((h) => h.fix).map((h) => h.fix);
  if (generic || cvFixes.length === 0) {
    cvFixes.push({
      title: 'Add the job’s top 5 keywords to your skills and summary',
      before: 'Skills: SQL, Excel, Tableau, Python',
      after: 'Skills: SQL (window functions, CTEs), Python (pandas), Tableau, A/B testing, KPI design, stakeholder reporting',
    });
  }

  const nextSteps = [
    { text: 'Reply within 48h thanking them and asking for one piece of feedback', when: 'Today' },
    { text: 'Apply the CV fixes below and re-run your match scores', when: 'Tomorrow' },
    { text: hits.some((h) => h.id === 'experiment') ? 'Complete the A/B testing micro-course and add a portfolio experiment' : 'Run a mock interview focused on this role type', when: 'This week' },
    { text: 'Re-apply to 3 similar roles that now score 85%+', when: 'Next week' },
  ];

  const quests = [
    { title: 'Send a feedback request to Lumen Pay', category: 'Network', xp: 60, difficulty: 'Easy', total: 1, verify: 'proof', proof: 'file', description: 'Use Nova’s draft — short, warm, one question. Add a screenshot of the sent message.' },
    { title: `Apply ${cvFixes.length} CV fix${cvFixes.length > 1 ? 'es' : ''} from the decoder`, category: 'Profile', xp: 40 + cvFixes.length * 40, difficulty: 'Easy', total: 1, verify: 'proof', proof: 'file', description: 'Apply the suggested rewrites, then upload your updated CV.' },
    hits.some((h) => h.id === 'experiment')
      ? { title: 'Run a portfolio A/B test analysis', category: 'Skills', xp: 220, difficulty: 'Hard', total: 1, verify: 'proof', proof: 'link', description: 'Analyse a public experiment dataset and add the link to your write-up.' }
      : { title: 'Do a targeted mock interview', category: 'Interview', xp: 160, difficulty: 'Medium', total: 1, verify: 'auto', goTo: 'coach', trackKey: 'interview', description: 'Practise the question types where this process stalled.' },
  ];

  const confidence = generic ? 58 : Math.min(92, 70 + hits.length * 6);
  const verdict = generic
    ? 'Likely screened out on keywords, not ability'
    : hits.some((h) => h.id === 'timing')
      ? 'Mostly timing — not a reflection of your profile'
      : 'Close call: a positioning gap, not a capability gap';

  return { verdict, confidence, signals: hits, reasons, cvFixes, nextSteps, quests };
}

/* ------------------------------------------------------------------ */
/*  Mock interview feedback                                            */
/* ------------------------------------------------------------------ */
export function evaluateAnswer(answer, question) {
  const text = answer.trim();
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean).length;
  const strengths = [];
  const improve = [];
  let score = 4;

  if (words >= 60) { score += 2; strengths.push('Good depth — you gave enough context.'); }
  else if (words >= 25) { score += 1; improve.push('Add a little more detail: aim for 150–250 words when spoken.'); }
  else improve.push('Too short. Walk through context, your action and the result.');

  if (/\d/.test(text)) { score += 1.5; strengths.push('You quantified the outcome.'); }
  else improve.push('Add a metric (%, time saved, revenue, users).');

  if (/(result|outcome|led to|so that|which meant|as a result|impact)/.test(lower)) { score += 1; strengths.push('Clear result at the end.'); }
  else improve.push('Close with the result — what changed because of you?');

  const kw = question.keywords.filter((k) => lower.includes(k));
  if (kw.length >= 2) { score += 1.5; strengths.push(`Hit the key concepts (${kw.slice(0, 3).join(', ')}).`); }
  else if (kw.length === 1) { score += 0.5; improve.push(`Mention more of what they listen for: ${question.keywords.slice(0, 3).join(', ')}.`); }
  else improve.push(`Interviewers listen for: ${question.keywords.slice(0, 3).join(', ')}.`);

  const iCount = (lower.match(/\bi\b/g) || []).length;
  const weCount = (lower.match(/\bwe\b/g) || []).length;
  if (weCount > iCount + 1) improve.push('Use “I” more to show your own ownership.');

  return { score: Math.min(10, Math.round(score * 10) / 10), strengths: strengths.slice(0, 2), improve: improve.slice(0, 2), tip: question.tip };
}

function cap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
