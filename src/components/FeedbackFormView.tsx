import { CheckCircle2, ChevronDown, Lock, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import {
  DEPARTMENTS,
  Department,
  ENGAGEMENT_TOPICS,
  EngagementTopic,
  FeedbackEntry,
  FeedbackQuestions,
  SEMESTERS,
  Semester,
  TOPIC_LABELS,
} from '../types/sies';
import { categorizeFeedback } from '../lib/rules';

interface FeedbackFormViewProps {
  onSubmitFeedback: (entry: FeedbackEntry) => void;
  userFeedbackCount: number;
  onClearUserFeedback: () => void;
  onViewAsSenior: () => void;
}

const SPEAKING_OPTIONS: FeedbackQuestions['speakingComfort'][] = [
  'Very comfortable',
  'Somewhat comfortable',
  'Hesitant',
  'Uncomfortable',
];

const APPROACH_OPTIONS: FeedbackQuestions['approachingEase'][] = [
  'Very easy',
  'Somewhat easy',
  'Difficult',
  'Have not tried',
];

const WORKLOAD_OPTIONS: FeedbackQuestions['workloadFeel'][] = [
  'Manageable',
  'Slightly heavy',
  'Heavy',
  'Overwhelming',
];

interface ConfirmationInfo {
  finalCategory: EngagementTopic;
  chosenCategory: EngagementTopic;
  method: 'chosen' | 'keyword' | 'fallback';
  matchedKeyword?: string;
}

export function FeedbackFormView({
  onSubmitFeedback,
  userFeedbackCount,
  onClearUserFeedback,
  onViewAsSenior,
}: FeedbackFormViewProps) {
  const [category, setCategory] = useState<EngagementTopic>('lack of confidence');
  const [speakingComfort, setSpeakingComfort] =
    useState<FeedbackQuestions['speakingComfort']>('Hesitant');
  const [approachingEase, setApproachingEase] =
    useState<FeedbackQuestions['approachingEase']>('Difficult');
  const [workloadFeel, setWorkloadFeel] =
    useState<FeedbackQuestions['workloadFeel']>('Slightly heavy');
  const [text, setText] = useState('');
  const [showOptionalCohort, setShowOptionalCohort] = useState(false);
  const [department, setDepartment] = useState<Department | ''>('');
  const [semester, setSemester] = useState<Semester | ''>('');
  const [confirmation, setConfirmation] = useState<ConfirmationInfo | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = categorizeFeedback(category, text);

    const newEntry: FeedbackEntry = {
      id: `fb-local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      category: result.category,
      text: text.trim() || undefined,
      questions: {
        speakingComfort,
        approachingEase,
        workloadFeel,
      },
      department: department || undefined,
      semester: semester || undefined,
      monthIndex: 5, // Latest month (Dec) so trends update immediately
      createdAt: new Date().toISOString(),
      source: 'user',
      categorizedBy: result.method,
    };

    onSubmitFeedback(newEntry);
    setConfirmation({
      finalCategory: result.category,
      chosenCategory: category,
      method: result.method,
      matchedKeyword: result.matchedKeyword,
    });
    setText('');
  };

  const resetForm = () => {
    setConfirmation(null);
    setCategory('lack of confidence');
    setSpeakingComfort('Hesitant');
    setApproachingEase('Difficult');
    setWorkloadFeel('Slightly heavy');
    setText('');
    setDepartment('');
    setSemester('');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <p className="text-xs font-medium text-slate-500 mb-1">
          Student view · Completely anonymous
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Share anonymous feedback
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
          No name, email, or student ID is collected. Your response helps improve class participation and student support.
        </p>
      </div>

      {/* Browser-only storage notice */}
      <div className="flex items-start gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-slate-700">
        <Lock className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <span className="font-semibold text-slate-900">Saved only in this browser:</span>{' '}
          New feedback is stored locally in <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">localStorage</code> and updates charts and rule-based insights immediately. Nothing is sent to a server.
        </p>
      </div>

      {confirmation ? (
        <section
          aria-live="polite"
          className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Thank you — your feedback was saved
              </h2>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                This response stays only in this browser. Faculty and Seniors only see combined topic totals (when at least 5 responses exist) and never see your optional text.
              </p>
            </div>
          </div>

          <dl className="bg-slate-50 border border-slate-200/80 rounded-lg p-4 space-y-2 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-slate-500">Categorised under</dt>
              <dd className="font-semibold text-slate-900">
                {TOPIC_LABELS[confirmation.finalCategory]}
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-slate-500">Categorisation method</dt>
              <dd className="text-slate-800">
                {confirmation.method === 'keyword'
                  ? `Keyword match ("${confirmation.matchedKeyword}") from your message`
                  : confirmation.method === 'chosen'
                  ? 'Your selected category'
                  : 'Defaulted to Other'}
              </dd>
            </div>
          </dl>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={resetForm}
              className="h-11 px-5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              Submit another response
            </button>
            <button
              type="button"
              onClick={onViewAsSenior}
              className="h-11 px-5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Preview updated Engagement totals
            </button>
          </div>
        </section>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-6"
        >
          {/* Category selection */}
          <div className="space-y-2">
            <label
              htmlFor="fb-category"
              className="block text-sm font-semibold text-slate-900"
            >
              Main topic
            </label>
            <p className="text-xs text-slate-500">
              Choose the closest topic. If you pick &ldquo;Other&rdquo; and add a note below, keywords in your note will help place it in the right topic.
            </p>
            <select
              id="fb-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as EngagementTopic)}
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {ENGAGEMENT_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {TOPIC_LABELS[t]}
                </option>
              ))}
            </select>
          </div>

          {/* Question 1 */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-slate-900">
              1. How comfortable do you feel speaking up in class?
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SPEAKING_OPTIONS.map((opt) => {
                const selected = speakingComfort === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSpeakingComfort(opt)}
                    aria-pressed={selected}
                    className={`min-h-[44px] px-3.5 py-2 text-left text-sm rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      selected
                        ? 'bg-blue-50 border-blue-700 text-blue-900 font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Question 2 */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-slate-900">
              2. How easy is it to approach seniors or join campus activities?
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {APPROACH_OPTIONS.map((opt) => {
                const selected = approachingEase === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setApproachingEase(opt)}
                    aria-pressed={selected}
                    className={`min-h-[44px] px-3.5 py-2 text-left text-sm rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      selected
                        ? 'bg-blue-50 border-blue-700 text-blue-900 font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Question 3 */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-slate-900">
              3. How manageable has your academic workload felt lately?
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {WORKLOAD_OPTIONS.map((opt) => {
                const selected = workloadFeel === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setWorkloadFeel(opt)}
                    aria-pressed={selected}
                    className={`min-h-[44px] px-3.5 py-2 text-left text-sm rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      selected
                        ? 'bg-blue-50 border-blue-700 text-blue-900 font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Optional text */}
          <div className="space-y-2">
            <label htmlFor="fb-text" className="block text-sm font-semibold text-slate-900">
              Optional message{' '}
              <span className="font-normal text-slate-500">(never shown individually)</span>
            </label>
            <textarea
              id="fb-text"
              rows={3}
              maxLength={400}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Share what gets in the way or what would make participating easier. Please avoid names."
              className="w-full p-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 resize-y"
            />
            <div className="flex justify-between text-xs text-slate-500">
              <span>Used only to help categorise &ldquo;Other&rdquo; responses locally.</span>
              <span className="font-mono tabular-nums">{text.length}/400</span>
            </div>
          </div>

          {/* Optional collapsed cohort details */}
          <div className="border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setShowOptionalCohort(!showOptionalCohort)}
              aria-expanded={showOptionalCohort}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform ${showOptionalCohort ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
              Add optional department or semester (for filter totals)
            </button>

            {showOptionalCohort && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                <div>
                  <label htmlFor="fb-dept" className="block text-xs font-medium text-slate-600 mb-1">
                    Department (optional)
                  </label>
                  <select
                    id="fb-dept"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as Department | '')}
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <option value="">Prefer not to say</option>
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="fb-sem" className="block text-xs font-medium text-slate-600 mb-1">
                    Semester (optional)
                  </label>
                  <select
                    id="fb-sem"
                    value={semester === '' ? '' : String(semester)}
                    onChange={(e) =>
                      setSemester(e.target.value === '' ? '' : (Number(e.target.value) as Semester))
                    }
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <option value="">Prefer not to say</option>
                    {SEMESTERS.map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto h-11 px-6 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Submit anonymous feedback
          </button>
        </form>
      )}

      {userFeedbackCount > 0 && (
        <div className="bg-slate-100/80 border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <span className="tabular-nums">
            You have {userFeedbackCount} saved feedback{' '}
            {userFeedbackCount === 1 ? 'entry' : 'entries'} stored only in this browser.
          </span>
          {confirmClear ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearUserFeedback();
                  setConfirmClear(false);
                }}
                className="font-semibold text-red-700 hover:text-red-800 min-h-[32px] px-2"
              >
                Confirm clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="font-medium text-slate-600 hover:text-slate-900 min-h-[32px] px-2"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-red-700 min-h-[32px]"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Clear local entries
            </button>
          )}
        </div>
      )}
    </div>
  );
}
