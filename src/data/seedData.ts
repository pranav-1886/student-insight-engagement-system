import {
  DEPARTMENTS,
  Department,
  EngagementTopic,
  FeedbackEntry,
  FeedbackQuestions,
  SEMESTERS,
  Semester,
  Student,
} from '../types/sies';

/** Deterministic PRNG (Mulberry32) so generated data is identical on every load. */
function createRng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function pick<T>(rng: () => number, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)];
}

const FIRST_NAMES = [
  'Aarav', 'Diya', 'Rohan', 'Ananya', 'Kabir', 'Meera', 'Vikram', 'Sneha',
  'Arjun', 'Priya', 'Karthik', 'Neha', 'Siddharth', 'Ishita', 'Dev', 'Riya',
  'Nikhil', 'Pooja', 'Aditya', 'Tanvi', 'Rahul', 'Kavya', 'Harsh', 'Shreya',
  'Manish', 'Anjali', 'Varun', 'Nisha', 'Kunal', 'Divya', 'Akash', 'Swati',
  'Pranav', 'Aishwarya', 'Gaurav', 'Simran', 'Yash', 'Mitali', 'Rishabh', 'Aditi',
  'Suresh', 'Lakshmi', 'Vivek', 'Bhavna', 'Tushar', 'Gauri', 'Sanket', 'Pallavi',
  'Abhishek', 'Ritu',
];

const LAST_NAMES = [
  'Sharma', 'Patel', 'Nair', 'Kulkarni', 'Reddy', 'Iyer', 'Verma', 'Desai',
  'Joshi', 'Mehta', 'Rao', 'Gupta', 'Menon', 'Bhat', 'Singh', 'Choudhary',
  'Banerjee', 'Pillai', 'Kapoor', 'Malhotra', 'Pawar', 'Gokhale', 'Sawant', 'Bose',
];

const DEPT_CODES: Record<Department, string> = {
  'Computer Science': 'CS',
  Electronics: 'EC',
  Mechanical: 'ME',
  Civil: 'CV',
};

function generateStudents(): Student[] {
  const rng = createRng(20260417);
  const students: Student[] = [];
  const usedNames = new Set<string>();

  for (let i = 0; i < 100; i++) {
    // Evenly distribute across 4 departments (25 each) and semesters (1,3,5,7)
    const department = DEPARTMENTS[i % DEPARTMENTS.length];
    const semester = SEMESTERS[Math.floor(i / DEPARTMENTS.length) % SEMESTERS.length];

    let name = `${pick(rng, FIRST_NAMES)} ${pick(rng, LAST_NAMES)}`;
    let guard = 0;
    while (usedNames.has(name) && guard < 20) {
      name = `${pick(rng, FIRST_NAMES)} ${pick(rng, LAST_NAMES)}`;
      guard++;
    }
    usedNames.add(name);

    const code = DEPT_CODES[department];
    const num = String(i + 1).padStart(3, '0');
    const id = `${code}-S${semester}-${num}`;

    // Shape distinct realistic student profiles so all flags are well-represented
    const roll = rng();
    let baseAtt: number;
    let drift: number;
    let assignments: number;
    let internal1: number;
    let internal2: number;
    let examOffset: number;

    if (roll < 0.14) {
      // Clear multi-flag academic decline profile (High attention)
      baseAtt = 82 + rng() * 10; // starts 82-92
      drift = -(14 + rng() * 14); // drops 14-28 points
      assignments = 42 + rng() * 24; // 42-66% (<70)
      internal1 = 38 + rng() * 16;
      internal2 = 34 + rng() * 16;
      examOffset = -(12 + rng() * 12);
    } else if (roll < 0.25) {
      // Solid internals but big exam drop or low attendance drop
      baseAtt = 80 + rng() * 12;
      drift = -(10 + rng() * 10);
      assignments = 62 + rng() * 26;
      internal1 = 68 + rng() * 16;
      internal2 = 66 + rng() * 16;
      examOffset = -(17 + rng() * 10); // triggers Flag D
    } else if (roll < 0.44) {
      // Moderate single-flag leaning profile
      baseAtt = 76 + rng() * 14;
      drift = -(2 + rng() * 9);
      assignments = rng() < 0.45 ? 54 + rng() * 14 : 72 + rng() * 20;
      internal1 = rng() < 0.25 ? 40 + rng() * 12 : 55 + rng() * 22;
      internal2 = rng() < 0.25 ? 38 + rng() * 12 : 56 + rng() * 22;
      examOffset = rng() < 0.25 ? -(16 + rng() * 6) : -6 + rng() * 12;
    } else {
      // Steady / strong profile (mostly Low attention)
      baseAtt = 83 + rng() * 14;
      drift = -4 + rng() * 8;
      assignments = 76 + rng() * 22;
      internal1 = 62 + rng() * 28;
      internal2 = 64 + rng() * 28;
      examOffset = -8 + rng() * 14;
    }

    // Add gentle department-semester realism without extreme bias
    if (department === 'Mechanical' && semester === 3) {
      baseAtt -= 2;
      assignments -= 3;
    }
    if (department === 'Electronics' && semester === 5) {
      examOffset -= 3;
    }

    // Construct smooth 6-month attendance curve with small noise
    const monthlyAttendance: number[] = [];
    for (let m = 0; m < 6; m++) {
      const progress = m / 5;
      const noise = (rng() - 0.5) * 4;
      const val = clamp(baseAtt + drift * progress + noise, 42, 99);
      monthlyAttendance.push(val);
    }

    const i1 = clamp(internal1, 24, 98);
    const i2 = clamp(internal2, 24, 98);
    const internalAvg = (i1 + i2) / 2;

    const finalExam: number | null =
      semester === 1 ? null : clamp(internalAvg + examOffset, 22, 98);

    students.push({
      id,
      name,
      department,
      semester,
      monthlyAttendance,
      assignmentsSubmitted: clamp(assignments, 30, 100),
      internal1: i1,
      internal2: i2,
      finalExam,
    });
  }

  // Ensure a crisp illustrative example exists (attendance 84 -> 66)
  const example = students.find((s) => s.semester === 3);
  if (example) {
    example.monthlyAttendance = [84, 81, 78, 74, 70, 66];
    example.assignmentsSubmitted = 61;
    example.internal1 = 58;
    example.internal2 = 52;
    example.finalExam = 41;
  }

  return students;
}

const FEEDBACK_TEXT_SAMPLES: Record<EngagementTopic, string[]> = {
  'lack of confidence': [
    'I understand the topic quietly but hesitate when asked to speak in front of class.',
    'Not sure if my basics are strong enough to join technical clubs yet.',
    'I want to present during seminars but worry my explanation will sound unclear.',
  ],
  'fear of judgement': [
    'Asking a simple doubt sometimes feels awkward when everyone else seems to know it.',
    'I avoid raising my hand because I worry classmates might laugh or judge.',
    'People who ask basic questions in group chats rarely get encouraging replies.',
  ],
  'unaware of activities': [
    'Most club events are announced only a day before or in small WhatsApp groups.',
    'I only heard about the coding workshop after registrations closed.',
    'There is no single notice board showing all upcoming department activities.',
  ],
  'difficulty approaching seniors': [
    'I do not know how to start a conversation with seniors without disturbing them.',
    'It feels like seniors mostly stay in their own circles outside formal orientation.',
    'Would love smaller mentoring pairs so talking to seniors feels natural.',
  ],
  'few chances to interact': [
    'Lectures end right before the next class, leaving little time for group discussion.',
    'Lab partners stay fixed all semester so we barely meet other classmates.',
    'Online notices replaced informal team activities this term.',
  ],
  'academic or social pressure': [
    'Back-to-back lab journals and internal prep leave almost no energy for clubs.',
    'Balancing assignments across subjects feels heavy right before tests.',
    'It is hard to take part in activities when every weekend feels tied to deadlines.',
  ],
  other: [
    'Bus timings make staying back for evening society meetings hard.',
    'A quiet reading room would help between practical sessions.',
    'Some event rooms feel too crowded to hear the speakers clearly.',
  ],
};

function generateSeedFeedback(): FeedbackEntry[] {
  const rng = createRng(99317205);

  // Exact topic distribution summing to 60.
  // "other" has 3 entries (< 5) so privacy suppression is visibly demonstrated out of the box.
  const topicPool: EngagementTopic[] = [
    ...Array(13).fill('lack of confidence'),
    ...Array(11).fill('fear of judgement'),
    ...Array(10).fill('unaware of activities'),
    ...Array(9).fill('difficulty approaching seniors'),
    ...Array(7).fill('few chances to interact'),
    ...Array(7).fill('academic or social pressure'),
    ...Array(3).fill('other'),
  ];

  // Deterministic Fisher-Yates shuffle
  for (let i = topicPool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [topicPool[i], topicPool[j]] = [topicPool[j], topicPool[i]];
  }

  // Slight upward trend in later months (Sep-Dec) as internal assessments ramp up
  const monthWeights = [0, 0, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 5];

  const entries: FeedbackEntry[] = topicPool.map((category, idx) => {
    const monthIndex = monthWeights[Math.floor(rng() * monthWeights.length)];
    const department = DEPARTMENTS[Math.floor(rng() * DEPARTMENTS.length)];
    const semester = SEMESTERS[Math.floor(rng() * SEMESTERS.length)];
    const texts = FEEDBACK_TEXT_SAMPLES[category];
    const text = texts[idx % texts.length];

    const speakingComfort: FeedbackQuestions['speakingComfort'] =
      category === 'fear of judgement' || category === 'lack of confidence'
        ? pick(rng, ['Hesitant', 'Uncomfortable', 'Hesitant'] as const)
        : pick(rng, ['Very comfortable', 'Somewhat comfortable', 'Hesitant'] as const);

    const approachingEase: FeedbackQuestions['approachingEase'] =
      category === 'difficulty approaching seniors' || category === 'few chances to interact'
        ? pick(rng, ['Difficult', 'Have not tried', 'Difficult'] as const)
        : pick(rng, ['Very easy', 'Somewhat easy', 'Difficult'] as const);

    const workloadFeel: FeedbackQuestions['workloadFeel'] =
      category === 'academic or social pressure'
        ? pick(rng, ['Heavy', 'Overwhelming', 'Heavy'] as const)
        : pick(rng, ['Manageable', 'Slightly heavy', 'Heavy'] as const);

    const monthNum = 7 + monthIndex; // Jul=7..Dec=12
    const day = String(1 + (idx % 26)).padStart(2, '0');

    return {
      id: `fb-seed-${String(idx + 1).padStart(3, '0')}`,
      category,
      text,
      questions: { speakingComfort, approachingEase, workloadFeel },
      department,
      semester,
      monthIndex,
      createdAt: `2026-${String(monthNum).padStart(2, '0')}-${day}T10:00:00.000Z`,
      source: 'seed',
      categorizedBy: 'chosen',
    };
  });

  return entries;
}

export const SEEDED_STUDENTS: Student[] = generateStudents();
export const SEEDED_FEEDBACK: FeedbackEntry[] = generateSeedFeedback();
