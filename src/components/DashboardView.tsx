import { ArrowRight, BarChart3, ChevronRight, MessageSquareText, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  DEPARTMENTS,
  FeedbackEntry,
  FilterState,
  MIN_PRIVACY_COUNT,
  MONTHS,
  PageRoute,
  StudentWithAnalysis,
} from '../types/sies';
import { computeEngagementSummary, generateInsights } from '../lib/rules';
import { EmptyState } from './EmptyState';
import { FilterBar } from './FilterBar';
import { InsightCard } from './InsightCard';
import { LevelIndicator } from './LevelIndicator';

interface DashboardViewProps {
  students: StudentWithAnalysis[];
  allStudentsCount: number;
  feedback: FeedbackEntry[];
  filters: FilterState;
  onFiltersChange: (next: FilterState) => void;
  onSelectStudent: (id: string) => void;
  onNavigate: (route: PageRoute) => void;
}

export function DashboardView({
  students,
  feedback,
  filters,
  onFiltersChange,
  onSelectStudent,
  onNavigate,
}: DashboardViewProps) {
  const total = students.length;
  const highCount = students.filter((s) => s.attentionLevel === 'High').length;
  const moderateCount = students.filter((s) => s.attentionLevel === 'Moderate').length;
  const lowCount = students.filter((s) => s.attentionLevel === 'Low').length;
  const needingAttentionCount = highCount + moderateCount;

  const avgAttendance = total
    ? Math.round(students.reduce((sum, s) => sum + s.attendanceLatest, 0) / total)
    : 0;
  const avgInternal = total
    ? Math.round((students.reduce((sum, s) => sum + s.internalAvg, 0) / total) * 10) / 10
    : 0;
  const examEligible = students.filter((s) => s.finalExam !== null);
  const avgExam = examEligible.length
    ? Math.round(
        examEligible.reduce((sum, s) => sum + (s.finalExam ?? 0), 0) / examEligible.length
      )
    : null;

  const engagement = computeEngagementSummary(feedback, filters);
  const topInsights = generateInsights(students, feedback, filters, true).slice(0, 3);

  const attendanceTrendData = MONTHS.map((month, idx) => ({
    month,
    Average: total
      ? Math.round(
          students.reduce((sum, s) => sum + (s.monthlyAttendance[idx] ?? 0), 0) / total
        )
      : 0,
  }));

  const levelChartData = [
    { name: 'High', count: highCount, color: '#B91C1C' },
    { name: 'Moderate', count: moderateCount, color: '#D97706' },
    { name: 'Low', count: lowCount, color: '#15803D' },
  ];

  // Department average comparison (shown when viewing all departments)
  const deptData = DEPARTMENTS.map((dept) => {
    const group = students.filter((s) => s.department === dept);
    const shortName = dept === 'Computer Science' ? 'CS' : dept.slice(0, 4);
    return {
      dept: shortName,
      fullDept: dept,
      Attendance: group.length
        ? Math.round(group.reduce((s, x) => s + x.attendanceLatest, 0) / group.length)
        : 0,
      Internals: group.length
        ? Math.round(group.reduce((s, x) => s + x.internalAvg, 0) / group.length)
        : 0,
      count: group.length,
    };
  }).filter((d) => d.count > 0);

  const priorityStudents = [...students]
    .filter((s) => s.attentionLevel !== 'Low')
    .sort((a, b) => b.flags.length - a.flags.length || a.attendanceLatest - b.attendanceLatest)
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">
            Faculty overview · Rule-based insights
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
        </div>
        <FilterBar filters={filters} onChange={onFiltersChange} />
      </div>

      {total === 0 ? (
        <EmptyState
          icon={<Users className="w-5 h-5" />}
          title="No students match this filter"
          description="Try widening the department or semester filter to view academic metrics and rule-based insights."
          actionLabel="Reset filters"
          onAction={() => onFiltersChange({ department: 'All', semester: 'All', level: 'All' })}
        />
      ) : (
        <>
          {/* Summary KPI strip */}
          <section
            aria-label="Key summary metrics"
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
          >
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <p className="text-xs font-medium text-slate-500">Students</p>
              <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
                {total}
              </p>
              <p className="mt-1 text-xs text-slate-600 tabular-nums">
                {highCount} High · {moderateCount} Moderate
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <p className="text-xs font-medium text-slate-500">Avg. attendance (Dec)</p>
              <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
                {avgAttendance}%
              </p>
              <p className="mt-1 text-xs text-slate-600 tabular-nums">
                6-month window (Jul–Dec)
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <p className="text-xs font-medium text-slate-500">Avg. internal marks</p>
              <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
                {avgInternal}%
              </p>
              <p className="mt-1 text-xs text-slate-600 tabular-nums">
                {avgExam === null ? 'Prev. exam: Not yet held' : `Prev. exam avg: ${avgExam}%`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('engagement')}
              className="text-left bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-4 sm:p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500">Anonymous feedback</p>
                <MessageSquareText className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              </div>
              <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
                {engagement.isGroupSuppressed ? `< ${MIN_PRIVACY_COUNT}` : engagement.totalCount}
              </p>
              <p className="mt-1 text-xs text-blue-700 font-medium">
                {engagement.isGroupSuppressed
                  ? 'Hidden for privacy'
                  : 'View engagement totals'}
              </p>
            </button>
          </section>

          {/* Charts row */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col">
              <div className="flex items-start justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Average attendance trend
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Monthly cohort average vs 75% benchmark
                  </p>
                </div>
                <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                  Jul–Dec
                </span>
              </div>
              <div className="h-56 sm:h-64 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={attendanceTrendData}
                    margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: '#64748B', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[50, 100]}
                      tick={{ fill: '#64748B', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#CBD5E1',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(val: unknown) => [`${val}%`, 'Average attendance']}
                    />
                    <ReferenceLine
                      y={75}
                      stroke="#B45309"
                      strokeDasharray="4 4"
                      label={{
                        value: '75%',
                        position: 'insideTopRight',
                        fill: '#B45309',
                        fontSize: 11,
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Average"
                      stroke="#1D4ED8"
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: '#1D4ED8', strokeWidth: 0 }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col">
              <div className="flex items-start justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Attention distribution
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {needingAttentionCount} of {total} students have 1+ flags
                  </p>
                </div>
                <BarChart3 className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              </div>
              <div className="h-56 sm:h-64 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={levelChartData}
                    margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#334155', fontSize: 12, fontWeight: 500 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#64748B', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: '#F1F5F9' }}
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#CBD5E1',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(val: unknown) => [`${val} students`, 'Count']}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={56}>
                      {levelChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* Department comparison when multiple departments visible + Priority students list */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Students needing attention
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Ranked by triggered rule flags (select any student for details)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('academic')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0 min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                >
                  View all
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              {priorityStudents.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-600">
                  No students in this filter currently hold High or Moderate attention flags.
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {priorityStudents.map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => onSelectStudent(s.id)}
                        className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors min-h-[56px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="text-sm font-medium text-slate-900 truncate">
                              {s.name}
                            </span>
                            <span className="font-mono text-xs text-slate-500 tabular-nums">
                              {s.id}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5 truncate">
                            {s.department} · Sem {s.semester} · {s.flags.length}{' '}
                            {s.flags.length === 1 ? 'flag' : 'flags'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <LevelIndicator level={s.attentionLevel} />
                          <ChevronRight
                            className="w-4 h-4 text-slate-400"
                            aria-hidden="true"
                          />
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Attendance &amp; internals by department
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Latest month attendance vs internal assessment average
                </p>
              </div>
              <div className="h-56 sm:h-64 w-full min-w-0 mt-auto">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={deptData}
                    margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="dept"
                      tick={{ fill: '#334155', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: '#64748B', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#CBD5E1',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      labelFormatter={(_, payload) =>
                        payload?.[0]?.payload?.fullDept ?? ''
                      }
                      formatter={(val: unknown, name: unknown) => [`${val}%`, String(name)]}
                    />
                    <Bar dataKey="Attendance" fill="#1D4ED8" radius={[4, 4, 0, 0]} maxBarSize={24} />
                    <Bar dataKey="Internals" fill="#64748B" radius={[4, 4, 0, 0]} maxBarSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center gap-4 mt-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-blue-700" aria-hidden="true" />
                  Attendance
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-slate-500" aria-hidden="true" />
                  Internal avg
                </span>
              </div>
            </div>
          </section>

          {/* Top 3 Rule-based insights */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Top rule-based insights
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Generated strictly from transparent thresholds — no black-box scoring
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('insights')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0 min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
              >
                All insights
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {topInsights.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
                No notable academic or engagement thresholds were triggered in this filtered group.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {topInsights.map((insight) => (
                  <InsightCard key={insight.id} insight={insight} compact />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
