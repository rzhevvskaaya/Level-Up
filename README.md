# LEVEL UP

**An AI career coach for Zhaopin that turns the job search into a game.**

Nova, our AI guide, reads a job seeker's CV, turns the job search into small quests with XP and levels, runs practice interviews, explains rejections and shows which jobs fit and why.

This is the clickable prototype we built for the **2026 Global OPC 3.0 Innovation and Entrepreneurship Challenge, Season 2**.
Project ID: **OPC2026-MWYWTS14**.

![Nova, the LEVEL UP mascot](docs/nova.png)

![Home screen: the career constellation](docs/screenshots/home.jpg)

---

## Contents

1. [Quick start](#quick-start)
2. [How to walk through the demo](#how-to-walk-through-the-demo)
3. [Screens](#screens)
4. [Game rules](#game-rules)
5. [Where the AI fits](#where-the-ai-fits)
6. [Project structure](#project-structure)
7. [Using the Nova mascot](#using-the-nova-mascot)
8. [Current status](#current-status)
9. [Team](#team)

---

## Quick start

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev
```

Open the address Vite prints in the terminal, usually http://localhost:5173.

To make a production build:

```bash
npm run build     # output goes to dist/
npm run preview   # serve the build locally
```

The prototype runs fully offline. It needs no API keys and no backend.

## How to walk through the demo

| Step | What to do | What you'll see |
|---|---|---|
| 1 | Click **Create account** | Nova greets you. Sign-up takes less than a minute |
| 2 | Upload any CV file | The CV is "read" and your experience and skills are listed |
| 3 | Answer 4 short questions | Nova works out your career type and gives you your first quests |
| 4 | Open **Journey** | Your career constellation: each finished quest is a gold star on the way to the job offer |
| 5 | Open **Quests** | Quest cards with rarity and XP. Tap **?** to see why Nova chose a quest |
| 6 | Open **Coach** | Mock interview with a score for each answer, plus the rejection decoder |
| 7 | Open **Jobs** | Describe your dream job in plain words. **Why me?** explains every match. **Surprise me** finds jobs in other fields |
| 8 | Apply to a 90%+ match | A few seconds later an interview invite arrives and you get +100 XP (simulated for the demo) |

Shortcuts:

- **Sign in** skips onboarding and opens the app with a demo profile at Level 4.
- Add `#mascots` to the address (for example `http://localhost:5173/#mascots`) to see every Nova mood, pose and accessory.

## Screens

| | |
|---|---|
| ![Sign up](docs/screenshots/auth.jpg) **Sign up.** Nova welcomes new users and says "Welcome back" to returning ones. | ![Onboarding quiz](docs/screenshots/quiz.jpg) **Onboarding.** Four questions about work style, setting, team and motivation. |
| ![Quests](docs/screenshots/quests.jpg) **Quests.** Collectible cards with rarity and XP. | ![Proof](docs/screenshots/proof.jpg) **Proof.** Quests done outside the app need a link or a file before XP is given. |
| ![Mock interview](docs/screenshots/interview.jpg) **Mock interview.** Each answer gets a score, one strength and one thing to improve. | ![Rejection decoder](docs/screenshots/decoder2.jpg) **Rejection decoder.** Likely reasons, CV fixes (before and after) and next steps. |
| ![Job matches](docs/screenshots/jobs.jpg) **Job matches.** "Why me?" shows the fit for skills, preferences, salary and growth. | ![Surprise me](docs/screenshots/surprise.jpg) **Surprise me.** Jobs in other industries that use 90% or more of your skills. |
| ![Level up](docs/screenshots/levelup.jpg) **Level up.** New levels unlock new titles and rewards. | ![Profile](docs/screenshots/profile.jpg) **Profile.** Stats, achievements, skills and CV strength. |

## Game rules

We designed the rules so that XP rewards real effort and results. Employers should get better candidates, not more spam.

- **Levels.** Going from level *n* to *n + 1* costs `400 + 150 × (n − 1)` XP (`xpForLevel` in `src/data/mock.js`).
- **No "mark as done" button.** A quest moves forward in one of two ways:
  - `verify: 'auto'`: the app tracks it when you do it in LEVEL UP, for example finishing a mock interview or decoding a rejection.
  - `verify: 'proof'`: things done elsewhere, such as a course or an updated CV, need a link or a file first.
- **Applying earns no XP**, so there is no reason to mass-apply. An interview invite earns **+100 XP** (`INVITE_XP`).
- **A failed quest doesn't end the game.** Nova offers an easier comeback quest and +25 XP for trying again.
- **Today's sparks.** Three small daily goals (earn XP, save 2 jobs, practise 3 answers). Finishing all three gives a +60 XP Supernova bonus.

## Where the AI fits

In the product, Nova runs on a large language model (an AI system behind Nova). The AI reads the user's data, plans the next steps and coaches in chat, and the game engine turns every AI result into quests, XP and levels.

**In this prototype the AI answers are simulated.** `src/lib/ai.js` contains rule-based mock functions that return realistic demo data, so the demo works without a model or internet connection. Each function has a fixed input and output shape. To connect a real model, replace the function body with a call to a backend route that returns the same JSON, and the interface keeps working.

| Function | Input | Output | Used for |
|---|---|---|---|
| `parseSearchIntent(query)` | free text | `{ remote, workStyle, salaryMin, industries, chips, summary }` | Jobs search in plain words |
| `rankJobs(jobs, intent)` | jobs and intent | jobs with `score` and `intentNotes` | Match scores and "Why me?" |
| `decodeRejection(text, stage)` | rejection email and stage | `{ verdict, confidence, signals, reasons, cvFixes, nextSteps, quests }` | Rejection decoder |
| `evaluateAnswer(answer, question)` | answer and question | `{ score, strengths, improve, tip }` | Mock interview feedback |

CV reading in onboarding uses sample data (`parsedCvSample`). In the MVP it becomes a PDF/DOCX parser plus an AI extraction step.

## Project structure

```
level-up/
├── index.html
├── package.json
├── vite.config.js
├── docs/                    images used in this README
└── src/
    ├── main.jsx             entry point (loads the Inter font and Tailwind)
    ├── index.css            design tokens: colours, fonts, animations
    ├── App.jsx              sign-up → onboarding → app, page routing, #mascots page
    ├── state/
    │   └── GameContext.jsx  game engine: XP, levels, quests, daily sparks, achievements, toasts
    ├── data/
    │   └── mock.js          demo user, quests, jobs, achievements, interview questions
    ├── lib/
    │   └── ai.js            mock AI functions (see "Where the AI fits")
    ├── components/
    │   ├── Mascot.jsx       Nova as an SVG: moods, poses, accessories, speech bubble, logo
    │   ├── Layout.jsx       sidebar, top bar with level ring and XP, profile menu, phone tab bar
    │   ├── ui.jsx           buttons, cards, progress bars, match badge, tabs, modal
    │   ├── QuestAction.jsx  quest buttons: go to the in-app task or submit proof
    │   ├── Sparks.jsx       "Today's sparks" daily goals
    │   ├── FailFlow.jsx     "Didn't work out": comfort from Nova and an easier comeback quest
    │   └── Feedback.jsx     XP and achievement toasts, level-up celebration
    └── pages/
        ├── Auth.jsx         sign up and sign in
        ├── Onboarding.jsx   CV upload, 4 questions, career type
        ├── Home.jsx         career constellation, today's sparks, Nova's job pick
        ├── Quests.jsx       quest cards
        ├── Jobs.jsx         plain-language search, "For you" and "Surprise me"
        ├── Coach.jsx        mock interview, rejection decoder, common questions
        ├── Profile.jsx      stats, achievements, About me, skills, CV strength
        └── MascotSheet.jsx  every Nova variation (open with #mascots)
```

**Tech stack:** React 19, Vite 6, Tailwind CSS 4, lucide-react icons, Inter font.

## Using the Nova mascot

```jsx
import Mascot, { MascotSays } from './components/Mascot';

<Mascot mood="excited" pose="cheer" accessory="crown" size={160} animate="hop" />

<MascotSays mood="caring" accessory="heart">
  That's okay. Here's an easier quest.
</MascotSays>
```

| Option | Values |
|---|---|
| `mood` | happy, wink, excited, thinking, caring, sad, cool, focused, surprised, sleepy |
| `pose` | idle, wave, cheer, shrug |
| `accessory` | none, headset, magnifier, crown, gradcap, sparkles, heart, briefcase, flag |
| `animate` | float, wiggle, hop |

## Current status

| Done | Next |
|---|---|
| Clickable prototype of every main flow | Connect the AI system and build the MVP (Jan–Feb 2027) |
| Game engine with fair XP rules | Integrate with Zhaopin accounts and job listings |
| Business model and financial model for 2027–2030 | Pilot inside Zhaopin with students and graduates (Mar–Aug 2027) |

Data is kept in memory, so refreshing the page resets the demo.

## Team

| Name | Role |
|---|---|
| Nikolai Shurchkov | Analyst, team captain: research, business model, financial model |
| Aleksandra Rzhevskaia | AI specialist: game logic, AI integration, personalisation |
| Alejandro García | App developer: prototype design and code |
