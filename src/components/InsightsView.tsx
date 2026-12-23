import { Lightbulb } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  FeedbackEntry,
  FilterState,
  MIN_PRIVACY_COUNT,
  Role,
  StudentWithAnalysis,
} from '../types/sies';
import { generateInsights } from '../lib/rules';
import { EmptyState } from './EmptyState';
import { FilterBar } from './FilterBar';
import { InsightCard } from './InsightCard';

interface InsightsViewProps {
  role: Role;
  students: StudentWithAnalysis[];
  feedback: FeedbackEntry[];
  filters: FilterState;
  onFiltersChange: (next: FilterState) => void;
}

type DomainFilter = 'all' | 'academic' | 'engagement';

export function InsightsView({
  role,
  students,
  feedback,
  filters,
  onFiltersChange,
}: InsightsViewProps) {
  const isSenior = role === 'senior';
  const [domainTab, setDomainTab] = useState<DomainFilter>(isSenior ? 'engagement' : 'all');

  const activeTab: DomainFilter = isSenior ? 'engagement' : domainTab;

  const allInsights = useMemo(
    () => generateInsights(students, feedback, filters, !isSenior),
    [students, feedback, filters, isSenior]
  );

  const visibleInsights = useMemo(() => {
    if (activeTab === 'all') return allInsights;
    return allInsights.filter((item) => item.domain === activeTab);
  }, [allInsights, activeTab]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">
            {isSenior ? 'Senior view · Engagement only' : 'Faculty view'} · Transparent logic
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Rule-based insights
          </h1>
        </div>
        <FilterBar filters={filters} onChange={onFiltersChange} />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 pb-4">
        <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
          Every card below is computed directly from clear thresholds—observed figures, a cautious possible explanation (&ldquo;may&rdquo;), and a practical next step.{' '}
          {isSenior &&
            `Engagement insights only appear when at least ${MIN_PRIVACY_COUNT} anonymous responses exist.`}
        </p>

        {!isSenior && (
          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto shrink-0"
            role="tablist"
            aria-label="Filter insight type"
          >
            {(['all', 'academic', 'engagement'] as DomainFilter[]).map((tab) => {
              const active = activeTab === tab;
              const label =
                tab === 'all' ? 'All' : tab === 'academic' ? 'Academic' : 'Engagement';
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setDomainTab(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {visibleInsights.length === 0 ? (
        <EmptyState
          icon={<Lightbulb className="w-5 h-5" />}
          title="No rule-based insights for this filter"
          description={
            activeTab === 'engagement' || isSenior
              ? `Either the filtered group has fewer than ${MIN_PRIVACY_COUNT} anonymous responses (hidden for privacy), or no single topic meets the ${MIN_PRIVACY_COUNT}-entry threshold yet.`
              : 'No academic or engagement thresholds were triggered in this filtered view. Try widening your department or semester filter.'
          }
          actionLabel="Reset filters"
          onAction={() => onFiltersChange({ department: 'All', semester: 'All', level: 'All' })}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {visibleInsights.map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))}
        </div>
      )}
    </div>
  );
}
