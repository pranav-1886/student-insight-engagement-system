import { ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  FeedbackEntry,
  FilterState,
  MIN_PRIVACY_COUNT,
  PageRoute,
  Role,
  TOPIC_SHORT_LABELS,
} from '../types/sies';
import { computeEngagementSummary } from '../lib/rules';
import { EmptyState } from './EmptyState';
import { FilterBar } from './FilterBar';

interface EngagementViewProps {
  role: Role;
  feedback: FeedbackEntry[];
  filters: FilterState;
  onFiltersChange: (next: FilterState) => void;
  onNavigate: (route: PageRoute) => void;
}

const LINE_COLORS = ['#0F766E', '#B45309', '#475569'];

export function EngagementView({
  role,
  feedback,
  filters,
  onFiltersChange,
  onNavigate,
}: EngagementViewProps) {
  const summary = computeEngagementSummary(feedback, filters);

  const barData = summary.visibleTopics.map((t) => ({
    name: TOPIC_SHORT_LABELS[t.topic],
    fullLabel: t.label,
    count: t.count,
    share: t.share,
  }));

  const topVisibleSeries = summary.visibleTopics.slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">
            {role === 'senior' ? 'Senior view' : 'Faculty view'} · Anonymous totals only
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Engagement
          </h1>
        </div>
        <FilterBar filters={filters} onChange={onFiltersChange} />
      </div>

      {/* Privacy guarantee notice */}
      <div className="flex items-start gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-slate-700">
        <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          Individual feedback messages are never shown to Faculty or Seniors. Only aggregate counts are displayed, and any topic or filtered group with fewer than{' '}
          <span className="font-mono font-medium tabular-nums">{MIN_PRIVACY_COUNT}</span> entries is hidden.
        </p>
      </div>

      {summary.isGroupSuppressed ? (
        <EmptyState
          icon={<Lock className="w-5 h-5" />}
          title="Filtered group hidden for privacy"
          description={`This filter contains fewer than ${MIN_PRIVACY_COUNT} anonymous feedback entries. To prevent anyone from being identified, counts and charts are hidden until at least ${MIN_PRIVACY_COUNT} entries exist.`}
          actionLabel="Reset filters"
          onAction={() => onFiltersChange({ department: 'All', semester: 'All', level: 'All' })}
        />
      ) : (
        <>
          {/* Summary cards */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <p className="text-xs font-medium text-slate-500">Total responses</p>
              <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
                {summary.totalCount}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Anonymous submissions in active view
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <p className="text-xs font-medium text-slate-500">Top visible topic</p>
              <p className="mt-1.5 text-lg font-semibold text-slate-900 leading-snug">
                {summary.topTopic ? summary.topTopic.label : 'None above threshold'}
              </p>
              <p className="mt-1 text-xs text-slate-600 tabular-nums">
                {summary.topTopic
                  ? `${summary.topTopic.count} responses (${summary.topTopic.share}%)`
                  : `All topics below ${MIN_PRIVACY_COUNT} entries`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('insights')}
              className="text-left bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-4 sm:p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <p className="text-xs font-medium text-slate-500">Rule-based insights</p>
              <p className="mt-1.5 text-lg font-semibold text-slate-900 leading-snug">
                Explore engagement actions
              </p>
              <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                Open insights
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Feedback counts by topic
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Showing topics with {MIN_PRIVACY_COUNT}+ anonymous entries
                </p>
              </div>

              {barData.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-600">
                  No individual topic has reached {MIN_PRIVACY_COUNT} entries under this filter yet.
                </p>
              ) : (
                <div className="h-64 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={barData}
                      layout="vertical"
                      margin={{ top: 4, right: 20, left: 8, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                      <XAxis
                        type="number"
                        allowDecimals={false}
                        tick={{ fill: '#64748B', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={118}
                        tick={{ fill: '#334155', fontSize: 11.5 }}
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
                        labelFormatter={(_, payload) =>
                          payload?.[0]?.payload?.fullLabel ?? ''
                        }
                        formatter={(val: unknown) => [`${val} responses`, 'Count']}
                      />
                      <Bar dataKey="count" fill="#1D4ED8" radius={[0, 5, 5, 0]} maxBarSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  6-month response trend
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Monthly total and top visible topics (Jul–Dec)
                </p>
              </div>
              <div className="h-64 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={summary.monthlyTrend}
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
                      allowDecimals={false}
                      tick={{ fill: '#64748B', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#CBD5E1',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Total"
                      stroke="#1D4ED8"
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: '#1D4ED8', strokeWidth: 0 }}
                    />
                    {topVisibleSeries.map((series, idx) => (
                      <Line
                        key={series.topic}
                        type="monotone"
                        dataKey={series.label}
                        stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                        strokeWidth={1.75}
                        strokeDasharray={idx === 2 ? '4 3' : undefined}
                        dot={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-blue-700" aria-hidden="true" />
                  Total
                </span>
                {topVisibleSeries.map((series, idx) => (
                  <span key={series.topic} className="inline-flex items-center gap-1.5">
                    <span
                      className="w-3 h-0.5"
                      style={{ backgroundColor: LINE_COLORS[idx % LINE_COLORS.length] }}
                      aria-hidden="true"
                    />
                    {TOPIC_SHORT_LABELS[series.topic]}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Accessible numeric breakdown list */}
          <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <h2 className="text-base font-semibold text-slate-900 mb-3">
              Topic breakdown
            </h2>
            {summary.visibleTopics.length === 0 ? (
              <p className="text-sm text-slate-600">
                No single topic meets the minimum threshold of {MIN_PRIVACY_COUNT} responses.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {summary.visibleTopics.map((item) => (
                  <li
                    key={item.topic}
                    className="py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4"
                  >
                    <div className="sm:w-64 text-sm font-medium text-slate-800 shrink-0">
                      {item.label}
                    </div>
                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-700 rounded-full"
                        style={{ width: `${Math.min(100, item.share)}%` }}
                      />
                    </div>
                    <div className="sm:w-28 sm:text-right font-mono text-xs text-slate-700 tabular-nums shrink-0">
                      {item.count} ({item.share}%)
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {summary.hiddenTopicCount > 0 && (
              <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                {summary.hiddenTopicCount}{' '}
                {summary.hiddenTopicCount === 1 ? 'topic is' : 'topics are'} currently hidden because{' '}
                {summary.hiddenTopicCount === 1 ? 'it has' : 'they have'} fewer than{' '}
                <span className="font-mono tabular-nums">{MIN_PRIVACY_COUNT}</span> anonymous responses.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
