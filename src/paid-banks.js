// SpecMyMind — Server-Gated Paid Puzzle Item Banks & Preview Career Selector
// Served exclusively via GET /api/bundle/unlocked after server-side Lifetime Pass / VIP verification.

export const PREVIEW_CAREER_TITLES = [
  'Software & Systems Architect',
  'Data Scientist / ML Researcher',
  'Product Manager / Growth Lead',
  'Industrial / Hardware Product Designer',
  'Architect / Urban Designer',
  'Mechanical / Robotics Engineer',
  'Master Electrician / Industrial Controls Tech',
  'Custom Furniture Maker / Prototype Craftsperson',
  'Management / Strategy Consultant',
  'Entrepreneur / Venture Founder',
  'Trial Attorney / Legal Strategist',
  'Clinical Psychologist / Executive Coach'
];

export const PAID_PUZZLE_BANKS = {
  INDUCTIVE_ITEMS: [
    {
      cards: ['Sundial', 'Hourglass', 'Stopwatch', 'Compass', 'Scale', 'Ruler'],
      answer: ['Sundial', 'Hourglass', 'Stopwatch'],
      principle: 'Devices that measure time'
    },
    {
      cards: ['Whale', 'Bat', 'Dolphin', 'Eagle', 'Shark', 'Beetle'],
      answer: ['Whale', 'Bat', 'Dolphin'],
      principle: 'Mammals'
    },
    {
      cards: ['Bridge', 'Tunnel', 'Ferry', 'Lighthouse', 'Dam', 'Aqueduct'],
      answer: ['Bridge', 'Tunnel', 'Ferry'],
      principle: 'Carry travelers across water'
    },
    {
      cards: ['Stethoscope', 'Microscope', 'Telescope', 'Compass', 'Metronome', 'Thermostat'],
      answer: ['Stethoscope', 'Microscope', 'Telescope'],
      principle: 'Amplify human senses to observe'
    },
    {
      cards: ['Volcano', 'Geyser', 'Hot Spring', 'Glacier', 'Canyon', 'Atoll'],
      answer: ['Volcano', 'Geyser', 'Hot Spring'],
      principle: 'Driven by geothermal heat'
    },
    {
      cards: ['Violin', 'Harp', 'Cello', 'Trumpet', 'Flute', 'Timpani'],
      answer: ['Violin', 'Harp', 'Cello'],
      principle: 'Stringed musical instruments'
    },
    {
      cards: ['Barcode', 'Morse Code', 'Braille', 'Prism', 'Pendulum', 'Compass'],
      answer: ['Barcode', 'Morse Code', 'Braille'],
      principle: 'Systems that encode text/data'
    },
    {
      cards: ['Origami', 'Papier-Mâché', 'Confetti', 'Pottery', 'Tapestry', 'Mosaic'],
      answer: ['Origami', 'Papier-Mâché', 'Confetti'],
      principle: 'Crafts made from paper'
    },
    {
      cards: ['Camel', 'Cactus', 'Scorpion', 'Penguin', 'Kelp', 'Sloth'],
      answer: ['Camel', 'Cactus', 'Scorpion'],
      principle: 'Adapted to desert ecosystems'
    },
    {
      cards: ['Thermos', 'Igloo', 'Wetsuit', 'Umbrella', 'Sunglasses', 'Earplugs'],
      answer: ['Thermos', 'Igloo', 'Wetsuit'],
      principle: 'Insulate to retain body/internal heat'
    }
  ],
  ANALYTICAL_ITEMS: [
    {
      type: 'Sequence',
      prompt: 'Arrange the scientific research lifecycle from earliest stage (1) to final stage (5).',
      clues: ['Order by logical causal dependency from start to finish.'],
      correctOrder: ['Hypothesis Formation', 'Controlled Experiment', 'Data Collection', 'Statistical Analysis', 'Peer-Reviewed Publication']
    },
    {
      type: 'Hierarchy',
      prompt: 'Order these biological levels of organization from smallest scale (1) to largest scale (6).',
      clues: ['Each level is physically composed of the level directly before it.'],
      correctOrder: ['Atom', 'Molecule', 'Organelle', 'Cell', 'Tissue', 'Organ']
    },
    {
      type: 'Systems Pipeline',
      prompt: 'Arrange this real-time telemetry pipeline from raw physical event (1) to operator action (5).',
      clues: ['Follow the exact data flow from measurement to alert.'],
      correctOrder: ['Sensor Capture', 'Data Ingestion', 'Cleaning & Normalization', 'Model Inference', 'Dashboard Alert']
    },
    {
      type: 'Deductive Ordering',
      prompt: 'Order the four conference speakers from 1st (earliest) to 4th (latest).',
      clues: [
        'Speaker C presents immediately before Speaker A.',
        'Speaker D does not speak first or last.',
        'Speaker B speaks after Speaker A.'
      ],
      correctOrder: ['Speaker C', 'Speaker A', 'Speaker D', 'Speaker B']
    },
    {
      type: 'Deductive Ranking',
      prompt: 'Rank the five engineering initiatives from Priority 1 (highest) to Priority 5 (lowest).',
      clues: [
        'Beta is higher priority than Gamma, and lower priority than Delta.',
        'Echo is ranked immediately below Gamma.',
        'Alpha is neither 1st nor 5th, and sits directly between Delta and Beta.'
      ],
      correctOrder: ['Delta', 'Alpha', 'Beta', 'Gamma', 'Echo']
    },
    {
      type: 'Deductive Floor Map',
      prompt: 'Assign the five departments from Floor 1 (bottom) to Floor 5 (top).',
      clues: [
        'R&D is two floors above Design (exactly one floor separates them).',
        'Finance is immediately above Legal.',
        'Ops is immediately below R&D.',
        'Legal is on a higher floor than R&D.'
      ],
      correctOrder: ['Design', 'Ops', 'R&D', 'Legal', 'Finance']
    }
  ],
  NUMBER_SERIES_ITEMS: [
    { seq: [4, 9, 14, 19, 24], ans: 29, hint: '+5' },
    { seq: [3, 6, 12, 24, 48], ans: 96, hint: '×2' },
    { seq: [2, 5, 10, 17, 26], ans: 37, hint: '+3, +5, +7, +9, +11' },
    { seq: [80, 74, 67, 59, 50], ans: 40, hint: '-6, -7, -8, -9, -10' },
    { seq: [2, 6, 12, 20, 30], ans: 42, hint: '+4, +6, +8, +10, +12' },
    { seq: [5, 11, 23, 47, 95], ans: 191, hint: '×2 + 1' },
    { seq: [10, 13, 11, 14, 12, 15], ans: 13, hint: '+3, -2 alternating' },
    { seq: [3, 4, 7, 11, 18, 29], ans: 47, hint: 'sum of prior two' },
    { seq: [2, 10, 4, 13, 8, 16, 16], ans: 19, hint: 'interleaved ×2 and +3' },
    { seq: [1, 2, 6, 24, 120], ans: 720, hint: 'factorial ×2, ×3, ×4, ×5, ×6' }
  ],
  WORD_ENCODING_PAIRS: [
    { en: 'Anchor', codeWord: 'KALDOR' },
    { en: 'Meadow', codeWord: 'VEMIN' },
    { en: 'Lantern', codeWord: 'TROSAL' },
    { en: 'Canyon', codeWord: 'BRELAK' },
    { en: 'Feather', codeWord: 'NUVIO' },
    { en: 'Compass', codeWord: 'ZORENT' },
    { en: 'Harbor', codeWord: 'PELMAR' },
    { en: 'Glacier', codeWord: 'SOVIK' },
    { en: 'Orchard', codeWord: 'DALVEN' },
    { en: 'Summit', codeWord: 'RONTEX' }
  ],
  DESIGN_PATTERNS: [
    { edges: [[0, 1], [1, 5], [5, 6], [6, 10], [10, 9]] },
    { edges: [[1, 2], [2, 6], [6, 9], [9, 5], [5, 1], [6, 11]] },
    { edges: [[0, 4], [4, 9], [9, 10], [10, 6], [6, 2], [9, 13]] },
    { edges: [[0, 5], [5, 2], [2, 7], [7, 10], [10, 13], [13, 8], [5, 9]] }
  ],
  WORD_ASSOC_ITEMS: [
    { cue: 'TABLE', opts: [{ w: 'Chair', v: 1 }, { w: 'Dinner', v: 1 }, { w: 'Wood', v: 0 }, { w: 'Cloth', v: 0 }, { w: 'Periodic', v: -1 }, { w: 'Horizon', v: -1 }] },
    { cue: 'OCEAN', opts: [{ w: 'Water', v: 1 }, { w: 'Waves', v: 1 }, { w: 'Blue', v: 0 }, { w: 'Ship', v: 0 }, { w: 'Abyss', v: -1 }, { w: 'Pressure', v: -1 }] },
    { cue: 'DOCTOR', opts: [{ w: 'Hospital', v: 1 }, { w: 'Nurse', v: 1 }, { w: 'Medicine', v: 0 }, { w: 'Health', v: 0 }, { w: 'Oath', v: -1 }, { w: 'Microscope', v: -1 }] },
    { cue: 'LIGHT', opts: [{ w: 'Dark', v: 1 }, { w: 'Sun', v: 1 }, { w: 'Lamp', v: 0 }, { w: 'Bright', v: 0 }, { w: 'Prism', v: -1 }, { w: 'Velocity', v: -1 }] },
    { cue: 'MUSIC', opts: [{ w: 'Song', v: 1 }, { w: 'Dance', v: 1 }, { w: 'Guitar', v: 0 }, { w: 'Rhythm', v: 0 }, { w: 'Counterpoint', v: -1 }, { w: 'Resonance', v: -1 }] },
    { cue: 'MOUNTAIN', opts: [{ w: 'Climb', v: 1 }, { w: 'Snow', v: 1 }, { w: 'Peak', v: 0 }, { w: 'Trail', v: 0 }, { w: 'Tectonic', v: -1 }, { w: 'Solitude', v: -1 }] },
    { cue: 'BRIDGE', opts: [{ w: 'River', v: 1 }, { w: 'Cross', v: 1 }, { w: 'Steel', v: 0 }, { w: 'Road', v: 0 }, { w: 'Tension', v: -1 }, { w: 'Metaphor', v: -1 }] },
    { cue: 'CLOCK', opts: [{ w: 'Time', v: 1 }, { w: 'Alarm', v: 1 }, { w: 'Watch', v: 0 }, { w: 'Hands', v: 0 }, { w: 'Entropy', v: -1 }, { w: 'Pendulum', v: -1 }] },
    { cue: 'BOOK', opts: [{ w: 'Read', v: 1 }, { w: 'Library', v: 1 }, { w: 'Pages', v: 0 }, { w: 'Story', v: 0 }, { w: 'Binding', v: -1 }, { w: 'Footnote', v: -1 }] },
    { cue: 'FIRE', opts: [{ w: 'Hot', v: 1 }, { w: 'Smoke', v: 1 }, { w: 'Camp', v: 0 }, { w: 'Flame', v: 0 }, { w: 'Oxidation', v: -1 }, { w: 'Forge', v: -1 }] },
    { cue: 'CITY', opts: [{ w: 'Traffic', v: 1 }, { w: 'Buildings', v: 1 }, { w: 'Street', v: 0 }, { w: 'Lights', v: 0 }, { w: 'Grid', v: -1 }, { w: 'Labyrinth', v: -1 }] },
    { cue: 'KEY', opts: [{ w: 'Lock', v: 1 }, { w: 'Door', v: 1 }, { w: 'House', v: 0 }, { w: 'Metal', v: 0 }, { w: 'Cipher', v: -1 }, { w: 'Minor', v: -1 }] }
  ],
  VOCAB_ITEMS: [
    { word: 'CANDID', ans: 'Frank and honest', choices: ['Frank and honest', 'Cautiously polite', 'Brightly colored', 'Carefully planned'] },
    { word: 'PRAGMATIC', ans: 'Practical and realistic', choices: ['Practical and realistic', 'Overly dramatic', 'Rigidly traditional', 'Deeply mysterious'] },
    { word: 'AMBIGUOUS', ans: 'Open to multiple meanings', choices: ['Open to multiple meanings', 'Eager to succeed', 'Completely balanced', 'Unusually generous'] },
    { word: 'MITIGATE', ans: 'Make less severe', choices: ['Make less severe', 'Move permanently', 'Argue fiercely', 'Examine closely'] },
    { word: 'EPHEMERAL', ans: 'Lasting a very short time', choices: ['Lasting a very short time', 'Glowing faintly', 'Essential to survival', 'Floating in air'] },
    { word: 'CORROBORATE', ans: 'Confirm with evidence', choices: ['Confirm with evidence', 'Work together on a task', 'Wear away gradually', 'Exaggerate a claim'] },
    { word: 'LACONIC', ans: 'Using very few words', choices: ['Using very few words', 'Lacking energy', 'Fond of luxury', 'Filled with sorrow'] },
    { word: 'EQUIVOCATE', ans: 'Use vague language to avoid committing', choices: ['Use vague language to avoid committing', 'Treat two sides equally', 'Calculate precisely', 'Speak with great clarity'] },
    { word: 'OBDURATE', ans: 'Stubbornly resistant to persuasion', choices: ['Stubbornly resistant to persuasion', 'Difficult to see clearly', 'Overly obedient', 'Long out of date'] },
    { word: 'PERSPICACIOUS', ans: 'Having keen insight and judgment', choices: ['Having keen insight and judgment', 'Prone to sweating easily', 'Relentlessly talkative', 'Overly suspicious'] },
    { word: 'DISSEMBLE', ans: 'Conceal true motives or feelings', choices: ['Conceal true motives or feelings', 'Take a machine apart', 'Gather a large crowd', 'Distribute widely'] },
    { word: 'INELUCTABLE', ans: 'Impossible to avoid or escape', choices: ['Impossible to avoid or escape', 'Unable to be read', 'Resistant to electricity', 'Unworthy of election'] }
  ]
};
