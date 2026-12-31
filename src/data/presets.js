// Starter demo universe (set on Jan 14, 2027 — "Quitter's Day" — so the user
// immediately experiences locked orbits, cruising, drift rescue, and shields)
// plus templates for forging new resolutions.

export const MISSION_TEMPLATES = [
  {
    name: 'Launch a Product',
    title: 'Ship & Launch My v1 Product',
    color: '#B87D32',
    targetDay: 151, // May 31, 2027
    milestones: [
      'Define core problem & minimal v1 scope',
      'Build working prototype end-to-end',
      'Test with 5 real early users & fix friction',
      'Publish live & share launch story publicly',
    ],
    tiers: {
      spark: 'Spend 5 min knocking out 1 tiny task on the next checkpoint',
      cruise: '45 min focused build session on the current milestone',
      full: 'Complete and ship a full checkpoint',
    },
    anchorCue: 'After dinner on Tue / Thu / Sun',
    why: 'I want to cross the finish line on something real instead of keeping ideas stuck in drafts.',
    rescueNote: 'Lower the scope, not the finish line. Pick the smallest piece of the next checkpoint and move it forward 1%.',
  },
  {
    name: 'Run a Race',
    title: 'Finish a Half-Marathon',
    color: '#2E8B7D',
    targetDay: 135, // May 15, 2027
    milestones: [
      'Register for a spring race & lock the date',
      'Run 10 km continuously at an easy pace',
      'Complete a 16 km long training run',
      'Cross the 21.1 km finish line',
    ],
    tiers: {
      spark: '10-min easy shakeout jog or mobility warm-up',
      cruise: 'Scheduled training run',
      full: 'Long weekend mileage milestone run',
    },
    anchorCue: 'Saturday mornings before checking messages',
    why: 'Training toward a concrete race date gives my mornings energy and proves what steady preparation can do.',
    rescueNote: 'A slow mile still builds your aerobic base. Lace up, go easy, and let consistency carry you to race day.',
  },
  {
    name: 'Pass an Exam',
    title: 'Earn My Certification',
    color: '#5E669A',
    targetDay: 105, // Apr 15, 2027
    milestones: [
      'Book exam date & assemble study syllabus',
      'Finish core domain notes & flashcards',
      'Score 80%+ on two full practice exams',
      'Sit and pass the official exam',
    ],
    tiers: {
      spark: 'Review 10 flashcards or 1 practice question',
      cruise: '30-min focused domain study block',
      full: 'Complete a full timed practice test',
    },
    anchorCue: 'Right after morning coffee on weekdays',
    why: 'Passing this opens new career leverage and locks in fundamentals I have meant to master for years.',
    rescueNote: 'Do not stare at the whole syllabus. Open one topic for 5 minutes and answer 3 questions.',
  },
  {
    name: 'Plan a Trip',
    title: 'Take My Dream Trip to Japan',
    color: '#3C7294',
    targetDay: 288, // Oct 15, 2027
    milestones: [
      'Set travel budget & open dedicated savings pot',
      'Book round-trip flights & request time off',
      'Reserve stays & draft loose neighborhood itinerary',
      'Board the flight & savor the trip',
    ],
    tiers: {
      spark: 'Spend 5 min bookmarking 1 spot or moving savings',
      cruise: '30-min trip planning & booking session',
      full: 'Lock in a major booking (flights or stays)',
    },
    anchorCue: 'Sunday afternoon with a cup of tea',
    why: 'Experiences we actually put on the calendar become lifelong memories instead of someday wishes.',
    rescueNote: 'Every big trip starts with one small booking. Do one tiny planning step today.',
  },
];

export const RESOLUTION_TEMPLATES = [
  {
    name: 'Move Consistently',
    title: 'Move My Body',
    category: 'body',
    color: '#2E8B7D',
    cadence: 'daily',
    tiers: {
      spark: 'Put on shoes & walk outside for 5 minutes',
      cruise: '30-minute run, lift, or brisk workout',
      full: '5km+ run or full 60-minute strength session',
    },
    anchorCue: 'Right after drinking my first glass of water',
    why: 'My energy, mood, and focus all start with how I treat my body. I want to feel strong and clear-headed in December 2027.',
    rescueNote: 'You do not need a heroic workout today. Just lace up your shoes and step outside for 5 minutes. Momentum beats intensity every single time.',
  },
  {
    name: 'Ship Projects',
    title: 'Build & Ship Ideas',
    category: 'craft',
    color: '#B87D32',
    cadence: '3x_week',
    tiers: {
      spark: 'Open the repo & write 10 lines or fix 1 tiny bug',
      cruise: '45 minutes of focused building with phone away',
      full: 'Ship a visible milestone or publish an update',
    },
    anchorCue: 'Right after finishing dinner on Mon/Wed/Fri',
    why: 'I am tired of half-finished ideas sitting in folders. 2027 is the year I become someone who finishes and shares.',
    rescueNote: 'Perfectionism is just procrastination in a tuxedo. Ship the ugly version. Open the editor for 3 minutes and see what happens.',
  },
  {
    name: 'Read Deeply',
    title: 'Read 20 Books',
    category: 'mind',
    color: '#5E669A',
    cadence: 'daily',
    tiers: {
      spark: 'Read just 2 pages before touching my phone',
      cruise: 'Read 20 pages with a warm drink',
      full: 'Finish a full chapter & jot 3 takeaways',
    },
    anchorCue: 'When I get into bed and plug my phone across the room',
    why: 'Scrolling leaves me foggy; reading expands my world and slows down my nervous system.',
    rescueNote: 'If this book feels like homework, permission granted to quit this book and pick one that excites you! Just read 2 pages tonight.',
  },
  {
    name: 'Learn a Skill',
    title: 'Practice a New Craft',
    category: 'craft',
    color: '#BE533C',
    cadence: '3x_week',
    tiers: {
      spark: '5 minutes of deliberate practice or 1 short lesson',
      cruise: '25 minutes of focused practice',
      full: 'Record or create a mini piece from scratch',
    },
    anchorCue: 'Right after lunch before opening Slack/email',
    why: 'Being a beginner again keeps life feeling vivid and wide open.',
    rescueNote: 'Feeling awkward means your brain is literally rewiring. Five messy minutes today keeps the door open.',
  },
  {
    name: 'Protect Sleep',
    title: 'Wind Down by 11 PM',
    category: 'life',
    color: '#3C7294',
    cadence: 'daily',
    tiers: {
      spark: 'Dim lights & put phone on charger by 11:15 PM',
      cruise: 'Screens off at 10:45 PM, lights out by 11 PM',
      full: 'Full 10:30 PM wind-down + 8 hours restful sleep',
    },
    anchorCue: 'When my 10:30 PM sunset alarm chimes',
    why: 'Tomorrow is built tonight. Every other resolution collapses when I am sleep-deprived.',
    rescueNote: 'Revenge bedtime procrastination steals tomorrow’s joy. Close the tabs — nothing online tonight matters more than how you feel at 8 AM.',
  },
];

export function createDemoState() {
  const resolutions = [
    {
      id: 'res-move',
      title: 'Move Every Morning',
      category: 'body',
      color: '#2E8B7D',
      cadence: 'daily',
      altitude: 88,
      tiers: {
        spark: 'Put on shoes & walk outside for 5 min',
        cruise: '30-min run, stretch, or gym session',
        full: '5km+ run or full 60-min strength workout',
      },
      anchorCue: 'Right after pouring morning coffee',
      timeCapsule: {
        why: 'Every great day I had last year started with moving my body before the world asked anything of me. I want 2027 to feel energized, not drained.',
        rescueNote: 'Hey tired future-me: zero guilt. You do NOT have to run today. Just put on your shoes and walk to the corner and back. Keep the orbit alive.',
        sealedDate: 'Dec 31, 2026',
      },
      shieldUntilDay: null,
      shieldReason: null,
      lastBurnDay: 13,
      orbitAngle: 0.4,
      orbitSpeed: 0.22,
      createdDay: 1,
    },
    {
      id: 'res-ship',
      kind: 'mission',
      title: 'Ship My First 2027 Project',
      category: 'craft',
      color: '#B87D32',
      cadence: '3x_week',
      altitude: 50,
      targetDay: 120, // Apr 30, 2027
      milestones: [
        { id: 'ms-1', title: 'Sketch core screens & scope v1', done: true, completedDay: 7 },
        { id: 'ms-2', title: 'Build working prototype & share with 2 friends', done: true, completedDay: 11 },
        { id: 'ms-3', title: 'Polish UX & fix top feedback items', done: false, completedDay: null },
        { id: 'ms-4', title: 'Launch publicly & celebrate v1', done: false, completedDay: null },
      ],
      tiers: {
        spark: 'Open the project & commit 1 tiny improvement',
        cruise: '45 min focused build session (phone in other room)',
        full: 'Finish a milestone checkpoint or publish an update',
      },
      anchorCue: 'After dinner on Tue / Thu / Sun',
      timeCapsule: {
        why: 'I have notebooks full of ideas I never launched. This year I am choosing finished & real over imaginary & perfect.',
        rescueNote: 'Stuck on a big problem? Shrink it until it feels almost silly. One small commit counts as a win today.',
        sealedDate: 'Dec 31, 2026',
      },
      shieldUntilDay: null,
      shieldReason: null,
      lastBurnDay: 11,
      orbitAngle: 2.1,
      orbitSpeed: 0.17,
      createdDay: 1,
    },
    {
      id: 'res-read',
      title: 'Read 20 Books in 2027',
      category: 'mind',
      color: '#5E669A',
      cadence: 'daily',
      altitude: 36,
      tiers: {
        spark: 'Read just 2 pages before touching my phone',
        cruise: 'Read 20 pages uninterrupted',
        full: 'Finish a chapter & capture 3 favorite lines',
      },
      anchorCue: 'Right when I get into bed (phone across the room)',
      timeCapsule: {
        why: 'I miss the calm focus I feel when I am lost in a great book instead of doomscrolling past midnight.',
        rescueNote: 'If you drifted off this one, check: is the current book boring you? You have full permission to drop a boring book and pick a page-turner. Just read 2 pages tonight!',
        sealedDate: 'Dec 31, 2026',
      },
      shieldUntilDay: null,
      shieldReason: null,
      lastBurnDay: 8,
      orbitAngle: 4.0,
      orbitSpeed: 0.13,
      createdDay: 1,
    },
    {
      id: 'res-sleep',
      title: 'Lights Out by 11 PM',
      category: 'life',
      color: '#3C7294',
      cadence: 'daily',
      altitude: 72,
      tiers: {
        spark: 'Plug phone in across the room by 11:15 PM',
        cruise: 'Screens off at 10:45 PM, asleep by 11 PM',
        full: 'Full analog wind-down & 8 hours sleep',
      },
      anchorCue: 'When my 10:30 PM warm-light reminder triggers',
      timeCapsule: {
        why: 'Sleep is the keystone habit. When I protect my nights, every other resolution becomes twice as easy.',
        rescueNote: 'Nothing on the internet at 11:30 PM is worth trading away tomorrow morning. Close the screen — future you will thank you at 7 AM.',
        sealedDate: 'Dec 31, 2026',
      },
      shieldUntilDay: 16,
      shieldReason: 'Heavy work launch week — pausing decay guilt-free',
      lastBurnDay: 11,
      orbitAngle: 5.4,
      orbitSpeed: 0.19,
      createdDay: 1,
    },
  ];

  const logs = [
    {
      id: 'seed-1',
      resolutionId: 'res-move',
      resolutionTitle: 'Move Every Morning',
      color: '#2E8B7D',
      day: 13,
      type: 'cruise',
      note: 'Crisp morning 3km jog — felt awesome after.',
      altitudeAfter: 88,
    },
    {
      id: 'seed-2',
      resolutionId: 'res-sleep',
      resolutionTitle: 'Lights Out by 11 PM',
      color: '#3C7294',
      day: 12,
      type: 'shield',
      note: 'Activated 4-day Orbit Shield: Heavy work launch week.',
      altitudeAfter: 72,
    },
    {
      id: 'seed-3',
      resolutionId: 'res-move',
      resolutionTitle: 'Move Every Morning',
      color: '#2E8B7D',
      day: 12,
      type: 'spark',
      note: 'Zero energy today, did a 5-min walk anyway. Orbit held!',
      altitudeAfter: 74,
    },
    {
      id: 'seed-4',
      resolutionId: 'res-ship',
      resolutionTitle: 'Build & Ship Side Projects',
      color: '#B87D32',
      day: 11,
      type: 'full',
      note: 'Published v0.1 prototype and shared with two friends!',
      altitudeAfter: 76,
    },
    {
      id: 'seed-5',
      resolutionId: 'res-sleep',
      resolutionTitle: 'Lights Out by 11 PM',
      color: '#3C7294',
      day: 11,
      type: 'cruise',
      note: 'Read on Kindle instead of scrolling.',
      altitudeAfter: 72,
    },
    {
      id: 'seed-6',
      resolutionId: 'res-move',
      resolutionTitle: 'Move Every Morning',
      color: '#2E8B7D',
      day: 10,
      type: 'cruise',
      note: '30-min mobility + kettlebells.',
      altitudeAfter: 70,
    },
    {
      id: 'seed-7',
      resolutionId: 'res-read',
      resolutionTitle: 'Read 20 Books in 2027',
      color: '#5E669A',
      day: 8,
      type: 'spark',
      note: 'Only managed 3 pages before falling asleep.',
      altitudeAfter: 68,
    },
    {
      id: 'seed-8',
      resolutionId: 'res-ship',
      resolutionTitle: 'Build & Ship Side Projects',
      color: '#B87D32',
      day: 7,
      type: 'cruise',
      note: 'Designed core screens.',
      altitudeAfter: 62,
    },
    {
      id: 'seed-9',
      resolutionId: 'res-move',
      resolutionTitle: 'Move Every Morning',
      color: '#2E8B7D',
      day: 6,
      type: 'full',
      note: 'First 5km of 2027!',
      altitudeAfter: 82,
    },
    {
      id: 'seed-10',
      resolutionId: 'res-read',
      resolutionTitle: 'Read 20 Books in 2027',
      color: '#5E669A',
      day: 5,
      type: 'cruise',
      note: 'Finished Chapter 2.',
      altitudeAfter: 74,
    },
  ];

  return {
    isDemo: true,
    northStar: 'Become someone who creates, moves & stays curious',
    currentDay: 14, // Jan 14, 2027 — "Quitter's Day"!
    energyLevel: 'steady',
    theme: 'light',
    themeStyle: 'almanac',
    soundEnabled: true,
    ambientMood: 'observatory',
    ambientVolume: 0.55,
    resolutions,
    completed: [],
    retired: [],
    logs,
  };
}

export function createFreshState() {
  return {
    isDemo: false,
    northStar: 'My 2027 North Star — click to edit',
    currentDay: 1, // Jan 1, 2027
    energyLevel: 'steady',
    theme: 'light',
    themeStyle: 'almanac',
    soundEnabled: true,
    ambientMood: 'observatory',
    ambientVolume: 0.55,
    resolutions: [],
    completed: [],
    retired: [],
    logs: [],
  };
}

const DEMO_SAMPLE_IDS = new Set(['res-move', 'res-ship', 'res-read', 'res-sleep']);
const DEMO_SAMPLE_TITLES = new Set([
  'Move Every Morning',
  'Build & Ship Side Projects',
  'Ship My First 2027 Project',
  'Read 20 Books in 2027',
  'Lights Out by 11 PM',
]);
const DEMO_NORTH_STAR = 'Become someone who creates, moves & stays curious';

export function isDemoResolution(res) {
  if (!res) return false;
  return (
    DEMO_SAMPLE_IDS.has(res.id) ||
    (DEMO_SAMPLE_TITLES.has(res.title) && res.category !== 'custom')
  );
}

export function hasDemoData(state) {
  if (!state) return false;
  return Boolean(
    state.isDemo ||
      (state.resolutions || []).some(isDemoResolution) ||
      (state.completed || []).some(isDemoResolution) ||
      (state.retired || []).some(isDemoResolution)
  );
}

/**
 * Removes sample demo resolutions & seed logs while preserving any custom
 * orbits the user may have already created.
 */
export function removeDemoData(state) {
  const demoIds = new Set();
  (state.resolutions || []).forEach((r) => {
    if (isDemoResolution(r)) demoIds.add(r.id);
  });
  (state.completed || []).forEach((r) => {
    if (isDemoResolution(r)) demoIds.add(r.id);
  });
  (state.retired || []).forEach((r) => {
    if (isDemoResolution(r)) demoIds.add(r.id);
  });

  const keptResolutions = (state.resolutions || []).filter((r) => !demoIds.has(r.id));
  const keptCompleted = (state.completed || []).filter((r) => !demoIds.has(r.id));
  const keptRetired = (state.retired || []).filter((r) => !demoIds.has(r.id));
  const keptLogs = (state.logs || []).filter(
    (l) => !demoIds.has(l.resolutionId) && !String(l.id || '').startsWith('seed-')
  );

  const hasCustomData =
    keptResolutions.length > 0 || keptCompleted.length > 0 || keptRetired.length > 0;

  return {
    ...state,
    isDemo: false,
    currentDay: hasCustomData ? state.currentDay : 1,
    northStar:
      !hasCustomData && state.northStar === DEMO_NORTH_STAR
        ? 'My 2027 North Star — click to edit'
        : state.northStar,
    resolutions: keptResolutions,
    completed: keptCompleted,
    retired: keptRetired,
    logs: keptLogs,
  };
}
