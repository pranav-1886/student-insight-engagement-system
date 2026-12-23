import {
  AttentionLevel,
  ENGAGEMENT_TOPICS,
  EngagementTopic,
  FeedbackEntry,
  FilterState,
  MIN_PRIVACY_COUNT,
  MONTHS,
  RuleInsight,
  Student,
  StudentFlag,
  StudentWithAnalysis,
  TOPIC_LABELS,
} from '../types/sies';

export function analyzeStudent(student: Student): StudentWithAnalysis {
  const att = student.monthlyAttendance;
  const attendanceStart = att[0] ?? 0;
  const attendanceLatest = att[att.length - 1] ?? 0;
  const attendanceAvg = Math.round(att.reduce((sum, v) => sum + v, 0) / att.length);
  const attendanceDelta = attendanceLatest - attendanceStart; // negative means drop
  const internalAvg = Math.round(((student.internal1 + student.internal2) / 2) * 10) / 10;
  const examGap =
    student.finalExam === null ? null : Math.round((internalAvg - student.finalExam) * 10) / 10;

  const flags: StudentFlag[] = [];

  // Flag A: Attendance below 75%, or down 10 points or more over 6 months.
  const isLowAttendance = attendanceLatest < 75;
  const isBigDrop = attendanceStart - attendanceLatest >= 10;
  if (isLowAttendance || isBigDrop) {
    let detail = '';
    if (isBigDrop && isLowAttendance) {
      detail = `Attendance fell from ${attendanceStart}% to ${attendanceLatest}% (down ${attendanceStart - attendanceLatest} pts, below 75%)`;
    } else if (isBigDrop) {
      detail = `Attendance fell from ${attendanceStart}% to ${attendanceLatest}% (down ${attendanceStart - attendanceLatest} pts over 6 months)`;
    } else {
      detail = `Current attendance is ${attendanceLatest}% (below 75% threshold)`;
    }

    flags.push({
      code: 'A',
      label: 'Attendance pattern',
      detail,
      nextStep:
        'Offer a brief, private check-in after class to share missed session notes and ask whether schedule support would help.',
    });
  }

  // Flag B: Assignments submitted below 70%.
  if (student.assignmentsSubmitted < 70) {
    flags.push({
      code: 'B',
      label: 'Assignments',
      detail: `Assignments submitted: ${student.assignmentsSubmitted}% (below 70% threshold)`,
      nextStep:
        'Share a checklist of pending submissions with clear priorities and ask if clarifying any brief would make restarting easier.',
    });
  }

  // Flag C: Internal average below 50%.
  if (internalAvg < 50) {
    flags.push({
      code: 'C',
      label: 'Internal average',
      detail: `Internal average is ${internalAvg}% across tests (${student.internal1}% and ${student.internal2}%, below 50%)`,
      nextStep:
        'Suggest a short topic-by-topic review session or peer study group focused on the foundational units from both internals.',
    });
  }

  // Flag D: Exam at least 15 points below internal average (previous semester).
  if (student.finalExam !== null && examGap !== null && examGap >= 15) {
    flags.push({
      code: 'D',
      label: 'Exam gap',
      detail: `Previous exam (${student.finalExam}%) is ${Math.round(examGap)} pts below internal average (${internalAvg}%)`,
      nextStep:
        'Review exam-style problem pacing and past paper structure together to help align test performance with coursework.',
    });
  }

  let attentionLevel: AttentionLevel = 'Low';
  if (flags.length >= 2) {
    attentionLevel = 'High';
  } else if (flags.length === 1) {
    attentionLevel = 'Moderate';
  }

  return {
    ...student,
    attendanceAvg,
    attendanceStart,
    attendanceLatest,
    attendanceDelta,
    internalAvg,
    examGap,
    flags,
    attentionLevel,
  };
}

export function filterStudents(
  students: StudentWithAnalysis[],
  filters: FilterState,
  searchQuery = ''
): StudentWithAnalysis[] {
  const q = searchQuery.trim().toLowerCase();
  return students.filter((s) => {
    if (filters.department !== 'All' && s.department !== filters.department) return false;
    if (filters.semester !== 'All' && s.semester !== filters.semester) return false;
    if (filters.level !== 'All' && s.attentionLevel !== filters.level) return false;
    if (q) {
      const hay = `${s.name} ${s.id} ${s.department} semester ${s.semester}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterFeedback(
  feedback: FeedbackEntry[],
  filters: Pick<FilterState, 'department' | 'semester'>
): FeedbackEntry[] {
  return feedback.filter((entry) => {
    if (filters.department !== 'All' && entry.department !== filters.department) return false;
    if (filters.semester !== 'All' && entry.semester !== filters.semester) return false;
    return true;
  });
}

/**
 * Categorise new feedback by the chosen category first, then by keywords when
 * the user selects "other" (allowing automatic refinement from message text).
 */
const KEYWORD_RULES: { topic: Exclude<EngagementTopic, 'other'>; keywords: string[] }[] = [
  {
    topic: 'fear of judgement',
    keywords: ['judge', 'judgement', 'judgment', 'laugh', 'embarrass', 'mock', 'silly', 'stupid', 'awkward', 'tease'],
  },
  {
    topic: 'lack of confidence',
    keywords: ['confidence', 'confident', 'shy', 'nervous', 'hesitate', 'hesitant', 'scared', 'afraid', 'doubt myself', 'stage fright', 'speak up'],
  },
  {
    topic: 'unaware of activities',
    keywords: ['unaware', 'know about', 'notice', 'announce', 'club', 'event', 'workshop', 'poster', 'register', 'missed registration', 'late info'],
  },
  {
    topic: 'difficulty approaching seniors',
    keywords: ['senior', 'seniors', 'mentor', 'approach', 'talk to older', 'upperclass', 'hierarchy', 'intimidating'],
  },
  {
    topic: 'few chances to interact',
    keywords: ['interact', 'interaction', 'chance', 'opportunity', 'group', 'team', 'social', 'connect', 'meet people', 'classmates', 'icebreaker'],
  },
  {
    topic: 'academic or social pressure',
    keywords: ['pressure', 'stress', 'stressed', 'burnout', 'overwhelm', 'workload', 'deadline', 'exam', 'assignment', 'busy', 'no time', 'balance'],
  },
];

export function categorizeFeedback(
  chosenCategory: EngagementTopic,
  text: string
): { category: EngagementTopic; method: 'chosen' | 'keyword' | 'fallback'; matchedKeyword?: string } {
  if (chosenCategory !== 'other') {
    return { category: chosenCategory, method: 'chosen' };
  }

  const normalized = text.trim().toLowerCase();
  if (!normalized) {
    return { category: 'other', method: 'fallback' };
  }

  for (const rule of KEYWORD_RULES) {
    for (const kw of rule.keywords) {
      if (normalized.includes(kw)) {
        return { category: rule.topic, method: 'keyword', matchedKeyword: kw };
      }
    }
  }

  return { category: 'other', method: 'fallback' };
}

export interface TopicAggregate {
  topic: EngagementTopic;
  label: string;
  count: number;
  share: number;
}

export interface EngagementSummary {
  totalCount: number;
  isGroupSuppressed: boolean;
  visibleTopics: TopicAggregate[];
  hiddenTopicCount: number;
  /** Per-month counts strictly for total and visible topics (>= 5 overall in filtered set) */
  monthlyTrend: Record<string, string | number>[];
  topTopic: TopicAggregate | null;
}

export function computeEngagementSummary(
  feedback: FeedbackEntry[],
  filters: Pick<FilterState, 'department' | 'semester'>
): EngagementSummary {
  const filtered = filterFeedback(feedback, filters);
  const totalCount = filtered.length;

  // Hide entire filtered group if fewer than 5 entries exist.
  if (totalCount < MIN_PRIVACY_COUNT) {
    return {
      totalCount,
      isGroupSuppressed: true,
      visibleTopics: [],
      hiddenTopicCount: 0,
      monthlyTrend: [],
      topTopic: null,
    };
  }

  const counts = new Map<EngagementTopic, number>();
  ENGAGEMENT_TOPICS.forEach((t) => counts.set(t, 0));
  filtered.forEach((entry) => {
    counts.set(entry.category, (counts.get(entry.category) ?? 0) + 1);
  });

  const visibleTopics: TopicAggregate[] = [];
  let hiddenTopicCount = 0;

  ENGAGEMENT_TOPICS.forEach((topic) => {
    const count = counts.get(topic) ?? 0;
    if (count >= MIN_PRIVACY_COUNT) {
      visibleTopics.push({
        topic,
        label: TOPIC_LABELS[topic],
        count,
        share: Math.round((count / totalCount) * 100),
      });
    } else if (count > 0) {
      hiddenTopicCount++;
    }
  });

  visibleTopics.sort((a, b) => b.count - a.count);

  // Build 6-month trend using ONLY total count and top 3 visible topics (>= 5 entries)
  const monthlyTrend: Record<string, string | number>[] = MONTHS.map((month, monthIdx) => {
    const row: Record<string, string | number> = {
      month,
      Total: filtered.filter((e) => e.monthIndex === monthIdx).length,
    };
    visibleTopics.slice(0, 3).forEach((vt) => {
      row[vt.label] = filtered.filter(
        (e) => e.monthIndex === monthIdx && e.category === vt.topic
      ).length;
    });
    return row;
  });

  return {
    totalCount,
    isGroupSuppressed: false,
    visibleTopics,
    hiddenTopicCount,
    monthlyTrend,
    topTopic: visibleTopics[0] ?? null,
  };
}

export function generateInsights(
  students: StudentWithAnalysis[],
  feedback: FeedbackEntry[],
  filters: Pick<FilterState, 'department' | 'semester'>,
  includeAcademic: boolean
): RuleInsight[] {
  const insights: RuleInsight[] = [];

  if (includeAcademic && students.length > 0) {
    const total = students.length;
    const highList = students.filter((s) => s.attentionLevel === 'High');
    const attDropList = students.filter((s) => s.attendanceStart - s.attendanceLatest >= 10);
    const lowAttList = students.filter((s) => s.attendanceLatest < 75);
    const lowAssignList = students.filter((s) => s.assignmentsSubmitted < 70);
    const lowInternalList = students.filter((s) => s.internalAvg < 50);
    const examGapEligible = students.filter((s) => s.finalExam !== null);
    const examGapList = examGapEligible.filter((s) => s.examGap !== null && s.examGap >= 15);

    if (highList.length > 0) {
      const pct = Math.round((highList.length / total) * 100);
      insights.push({
        id: 'acad-high-attention',
        domain: 'academic',
        priority: pct >= 20 ? 'high' : 'moderate',
        title: 'Multiple academic indicators appearing together',
        observed: `${highList.length} of ${total} students (${pct}%) triggered 2 or more attention flags in the active view.`,
        possibleExplanation:
          'When two or more indicators appear at the same time, students may be facing overlapping coursework gaps rather than an isolated difficult test.',
        suggestedAction:
          'Schedule short, optional 1-on-1 check-ins for High attention students to agree on one manageable goal for the coming fortnight.',
        metricCount: highList.length,
      });
    }

    if (attDropList.length >= 3 || lowAttList.length >= 5) {
      const avgStart = Math.round(
        students.reduce((s, x) => s + x.attendanceStart, 0) / total
      );
      const avgLatest = Math.round(
        students.reduce((s, x) => s + x.attendanceLatest, 0) / total
      );
      insights.push({
        id: 'acad-attendance-trend',
        domain: 'academic',
        priority: attDropList.length >= 6 ? 'high' : 'moderate',
        title: 'Attendance drops across the 6-month window',
        observed: `${attDropList.length} students dropped by 10+ points, and ${lowAttList.length} are currently below 75%. Group average moved from ${avgStart}% (Jul) to ${avgLatest}% (Dec).`,
        possibleExplanation:
          'Declining attendance later in the semester may reflect rising assessment load, commute friction, or students falling behind in sequential topics.',
        suggestedAction:
          'Publish concise recap notes for key lectures and review whether lab or assignment deadlines cluster in the same weeks.',
        metricCount: Math.max(attDropList.length, lowAttList.length),
      });
    }

    if (lowAssignList.length > 0) {
      const pct = Math.round((lowAssignList.length / total) * 100);
      insights.push({
        id: 'acad-assignments',
        domain: 'academic',
        priority: pct >= 25 ? 'high' : 'moderate',
        title: 'Assignment submission below 70%',
        observed: `${lowAssignList.length} of ${total} students (${pct}%) have submitted fewer than 70% of assignments.`,
        possibleExplanation:
          'Lower submission rates may occur when instructions feel unclear, milestones are weighted all at once, or students miss early foundational tasks.',
        suggestedAction:
          'Break upcoming assignments into smaller checkpoints and offer an open Q&A slot 48 hours before deadlines.',
        metricCount: lowAssignList.length,
      });
    }

    if (examGapList.length > 0 && examGapEligible.length > 0) {
      const pct = Math.round((examGapList.length / examGapEligible.length) * 100);
      insights.push({
        id: 'acad-exam-gap',
        domain: 'academic',
        priority: pct >= 20 ? 'moderate' : 'info',
        title: 'Gap between internals and previous final exam',
        observed: `${examGapList.length} of ${examGapEligible.length} eligible students (${pct}%) scored 15+ points lower in their previous final exam than their current internal average. (Semester 1 excluded.)`,
        possibleExplanation:
          'A gap between internal scores and final exams may suggest that continuous coursework feels more approachable than timed, full-syllabus exams.',
        suggestedAction:
          'Run one timed mock question walkthrough with clear marking rubrics before the end-of-semester exam.',
        metricCount: examGapList.length,
      });
    }

    if (lowInternalList.length > 0) {
      const pct = Math.round((lowInternalList.length / total) * 100);
      insights.push({
        id: 'acad-internals',
        domain: 'academic',
        priority: pct >= 15 ? 'moderate' : 'info',
        title: 'Internal assessment average under 50%',
        observed: `${lowInternalList.length} of ${total} students (${pct}%) hold an internal average below 50% across both assessments.`,
        possibleExplanation:
          'Students scoring below 50% in both tests may need targeted reinforcement on core concepts before advancing to later modules.',
        suggestedAction:
          'Set up optional peer-assisted revision circles covering the three lowest-scoring topics from Internal 1 and Internal 2.',
        metricCount: lowInternalList.length,
      });
    }
  }

  // Engagement insights (always strictly privacy-filtered >= 5 entries!)
  const eng = computeEngagementSummary(feedback, filters);
  if (!eng.isGroupSuppressed && eng.visibleTopics.length > 0) {
    const scopeLabel =
      filters.department !== 'All' || filters.semester !== 'All'
        ? 'in the selected filter'
        : 'overall';

    eng.visibleTopics.slice(0, 4).forEach((vt, idx) => {
      const copy = ENGAGEMENT_INSIGHT_COPY[vt.topic];
      insights.push({
        id: `eng-${vt.topic.replace(/\s+/g, '-')}`,
        domain: 'engagement',
        priority: idx === 0 ? 'high' : vt.share >= 15 ? 'moderate' : 'info',
        title: copy.title,
        observed: `${vt.count} of ${eng.totalCount} anonymous responses (${vt.share}%) ${scopeLabel} cited "${vt.label}".`,
        possibleExplanation: copy.possibleExplanation,
        suggestedAction: copy.suggestedAction,
        metricCount: vt.count,
      });
    });

    // Trend insight comparing first 3 months vs last 3 months
    const filteredEntries = filterFeedback(feedback, filters);
    const firstHalf = filteredEntries.filter((e) => e.monthIndex < 3).length;
    const secondHalf = filteredEntries.filter((e) => e.monthIndex >= 3).length;
    if (firstHalf >= MIN_PRIVACY_COUNT && secondHalf >= MIN_PRIVACY_COUNT && secondHalf > firstHalf) {
      const pctRise = Math.round(((secondHalf - firstHalf) / firstHalf) * 100);
      insights.push({
        id: 'eng-trend-rise',
        domain: 'engagement',
        priority: pctRise >= 40 ? 'moderate' : 'info',
        title: 'Anonymous engagement reports increased late in the term',
        observed: `Responses rose from ${firstHalf} (Jul–Sep) to ${secondHalf} (Oct–Dec), an increase of ${pctRise}% ${scopeLabel}.`,
        possibleExplanation:
          'Higher feedback volume in later months may coincide with heavier assessment schedules and increased hesitation around joining optional activities.',
        suggestedAction:
          'Schedule low-pressure interaction events earlier in the semester before internal assessment weeks peak.',
        metricCount: secondHalf,
      });
    }
  }

  return insights;
}

const ENGAGEMENT_INSIGHT_COPY: Record<
  EngagementTopic,
  { title: string; possibleExplanation: string; suggestedAction: string }
> = {
  'lack of confidence': {
    title: 'Confidence barrier to participation',
    possibleExplanation:
      'Students may hold back from speaking up or joining clubs when activities appear aimed only at already-experienced participants.',
    suggestedAction:
      'Introduce beginner-friendly demo sessions and small pair-based discussions before inviting full-class participation.',
  },
  'fear of judgement': {
    title: 'Fear of judgement when asking questions',
    possibleExplanation:
      'Students may stay quiet during lectures or group chats when they worry basic questions will draw negative reactions from peers.',
    suggestedAction:
      'Provide anonymous Q&A boards during lectures and normalize revisiting foundational concepts openly.',
  },
  'unaware of activities': {
    title: 'Low visibility of clubs and events',
    possibleExplanation:
      'Information may be fragmented across informal chat groups, causing students outside core circles to miss deadlines.',
    suggestedAction:
      'Maintain one shared weekly digest or notice calendar announcing activities at least 7 days in advance.',
  },
  'difficulty approaching seniors': {
    title: 'Barriers to connecting with seniors',
    possibleExplanation:
      'First- and second-year students may feel unsure how to initiate informal conversations with senior students without a structured introduction.',
    suggestedAction:
      'Host small, casual mentor tables (4–5 students per senior) focused on Q&A rather than formal presentations.',
  },
  'few chances to interact': {
    title: 'Limited structured chances to interact',
    possibleExplanation:
      'Tight back-to-back timetables may leave little informal space for classmates to collaborate beyond fixed lab partners.',
    suggestedAction:
      'Rotate short group activities inside lectures or schedule one informal department mixer each month.',
  },
  'academic or social pressure': {
    title: 'Academic or social pressure limiting engagement',
    possibleExplanation:
      'Competing deadlines and assessment cycles may leave students with less time and energy for co-curricular participation.',
    suggestedAction:
      'Coordinate club calendars away from internal test weeks and offer short, drop-in sessions requiring no prep.',
  },
  other: {
    title: 'General logistics and environment factors',
    possibleExplanation:
      'Practical details such as transit timings, room comfort, or scheduling may affect how easily students can stay after classes.',
    suggestedAction:
      'Run a quick semester-end logistics check covering event timing, room capacity, and evening commute options.',
  },
};
