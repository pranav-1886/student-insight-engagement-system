export type Role = 'faculty' | 'senior' | 'student';

export type Department = 'Computer Science' | 'Electronics' | 'Mechanical' | 'Civil';

export type Semester = 1 | 3 | 5 | 7;

export type AttentionLevel = 'High' | 'Moderate' | 'Low';

export type FlagCode = 'A' | 'B' | 'C' | 'D';

export type EngagementTopic =
  | 'lack of confidence'
  | 'fear of judgement'
  | 'unaware of activities'
  | 'difficulty approaching seniors'
  | 'few chances to interact'
  | 'academic or social pressure'
  | 'other';

export interface StudentFlag {
  code: FlagCode;
  label: string;
  detail: string;
  nextStep: string;
}

export interface Student {
  id: string;
  name: string;
  department: Department;
  semester: Semester;
  /** 6 monthly attendance percentages from Jul (index 0) to Dec (index 5) */
  monthlyAttendance: number[];
  /** Assignments submitted percentage (0-100) */
  assignmentsSubmitted: number;
  internal1: number;
  internal2: number;
  /** Final exam from previous semester; null for Semester 1 ("Not yet held") */
  finalExam: number | null;
}

export interface StudentWithAnalysis extends Student {
  attendanceAvg: number;
  attendanceStart: number;
  attendanceLatest: number;
  attendanceDelta: number;
  internalAvg: number;
  examGap: number | null;
  flags: StudentFlag[];
  attentionLevel: AttentionLevel;
}

export interface FeedbackQuestions {
  speakingComfort: 'Very comfortable' | 'Somewhat comfortable' | 'Hesitant' | 'Uncomfortable';
  approachingEase: 'Very easy' | 'Somewhat easy' | 'Difficult' | 'Have not tried';
  workloadFeel: 'Manageable' | 'Slightly heavy' | 'Heavy' | 'Overwhelming';
}

export interface FeedbackEntry {
  id: string;
  category: EngagementTopic;
  /** Stored only for categorization/local demo; never rendered to Faculty or Seniors */
  text?: string;
  questions: FeedbackQuestions;
  /** Optional cohort context used strictly for aggregate filtering */
  department?: Department;
  semester?: Semester;
  /** Month index 0 (Jul) to 5 (Dec) */
  monthIndex: number;
  createdAt: string;
  source: 'seed' | 'user';
  categorizedBy?: 'chosen' | 'keyword' | 'fallback';
}

export interface RuleInsight {
  id: string;
  domain: 'academic' | 'engagement';
  priority: 'high' | 'moderate' | 'info';
  title: string;
  observed: string;
  possibleExplanation: string;
  suggestedAction: string;
  metricCount: number;
}

export interface FilterState {
  department: Department | 'All';
  semester: Semester | 'All';
  level: AttentionLevel | 'All';
}

export type PageRoute =
  | 'dashboard'
  | 'academic'
  | 'student-detail'
  | 'engagement'
  | 'feedback'
  | 'insights';

export const DEPARTMENTS: Department[] = [
  'Computer Science',
  'Electronics',
  'Mechanical',
  'Civil',
];

export const SEMESTERS: Semester[] = [1, 3, 5, 7];

export const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export const ENGAGEMENT_TOPICS: EngagementTopic[] = [
  'lack of confidence',
  'fear of judgement',
  'unaware of activities',
  'difficulty approaching seniors',
  'few chances to interact',
  'academic or social pressure',
  'other',
];

export const TOPIC_LABELS: Record<EngagementTopic, string> = {
  'lack of confidence': 'Lack of confidence',
  'fear of judgement': 'Fear of judgement',
  'unaware of activities': 'Unaware of activities',
  'difficulty approaching seniors': 'Difficulty approaching seniors',
  'few chances to interact': 'Few chances to interact',
  'academic or social pressure': 'Academic or social pressure',
  other: 'Other',
};

export const TOPIC_SHORT_LABELS: Record<EngagementTopic, string> = {
  'lack of confidence': 'Confidence',
  'fear of judgement': 'Fear of judgement',
  'unaware of activities': 'Unaware of events',
  'difficulty approaching seniors': 'Approaching seniors',
  'few chances to interact': 'Few chances',
  'academic or social pressure': 'Pressure',
  other: 'Other',
};

export const MIN_PRIVACY_COUNT = 5;
