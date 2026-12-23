import { RuleInsight } from '../types/sies';

interface InsightCardProps {
  insight: RuleInsight;
  compact?: boolean;
}

const DOMAIN_LABEL: Record<RuleInsight['domain'], string> = {
  academic: 'Academic',
  engagement: 'Engagement',
};

const PRIORITY_LABEL: Record<RuleInsight['priority'], string> = {
  high: 'High priority',
  moderate: 'Moderate priority',
  info: 'Notable pattern',
};

const PRIORITY_TEXT_CLASS: Record<RuleInsight['priority'], string> = {
  high: 'text-red-700',
  moderate: 'text-amber-800',
  info: 'text-slate-600',
};

export function InsightCard({ insight, compact = false }: InsightCardProps) {
  return (
    <article className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col gap-3">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
          <span className="font-medium text-slate-700">{DOMAIN_LABEL[insight.domain]}</span>
          <span aria-hidden="true">·</span>
          <span className={`font-medium ${PRIORITY_TEXT_CLASS[insight.priority]}`}>
            {PRIORITY_LABEL[insight.priority]}
          </span>
        </div>
        <h3 className="text-base font-semibold text-slate-900 leading-snug">
          {insight.title}
        </h3>
      </div>

      <dl className={`grid gap-3 ${compact ? 'text-xs sm:text-sm' : 'text-sm'}`}>
        <div>
          <dt className="text-xs font-semibold text-slate-500 mb-0.5">Observed</dt>
          <dd className="text-slate-800 leading-relaxed tabular-nums">{insight.observed}</dd>
        </div>

        <div>
          <dt className="text-xs font-semibold text-slate-500 mb-0.5">Possible explanation</dt>
          <dd className="text-slate-700 leading-relaxed">{insight.possibleExplanation}</dd>
        </div>

        <div className="pt-2.5 border-t border-slate-100">
          <dt className="text-xs font-semibold text-blue-800 mb-0.5">Suggested action</dt>
          <dd className="text-slate-800 leading-relaxed">{insight.suggestedAction}</dd>
        </div>
      </dl>
    </article>
  );
}
