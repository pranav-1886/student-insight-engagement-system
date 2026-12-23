import { RotateCcw } from 'lucide-react';
import {
  AttentionLevel,
  DEPARTMENTS,
  Department,
  FilterState,
  SEMESTERS,
  Semester,
} from '../types/sies';

interface FilterBarProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  showLevelFilter?: boolean;
  onReset?: () => void;
}

export function FilterBar({
  filters,
  onChange,
  showLevelFilter = false,
  onReset,
}: FilterBarProps) {
  const hasActiveFilter =
    filters.department !== 'All' ||
    filters.semester !== 'All' ||
    (showLevelFilter && filters.level !== 'All');

  const handleReset = () => {
    if (onReset) {
      onReset();
    } else {
      onChange({ department: 'All', semester: 'All', level: 'All' });
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      <label className="sr-only" htmlFor="filter-dept">
        Filter by department
      </label>
      <select
        id="filter-dept"
        value={filters.department}
        onChange={(e) =>
          onChange({ ...filters, department: e.target.value as Department | 'All' })
        }
        className="h-10 min-w-0 flex-1 sm:flex-none sm:w-44 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
      >
        <option value="All">All departments</option>
        {DEPARTMENTS.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>

      <label className="sr-only" htmlFor="filter-sem">
        Filter by semester
      </label>
      <select
        id="filter-sem"
        value={filters.semester === 'All' ? 'All' : String(filters.semester)}
        onChange={(e) =>
          onChange({
            ...filters,
            semester: e.target.value === 'All' ? 'All' : (Number(e.target.value) as Semester),
          })
        }
        className="h-10 min-w-0 flex-1 sm:flex-none sm:w-36 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
      >
        <option value="All">All semesters</option>
        {SEMESTERS.map((sem) => (
          <option key={sem} value={sem}>
            Semester {sem}
          </option>
        ))}
      </select>

      {showLevelFilter && (
        <>
          <label className="sr-only" htmlFor="filter-level">
            Filter by attention level
          </label>
          <select
            id="filter-level"
            value={filters.level}
            onChange={(e) =>
              onChange({ ...filters, level: e.target.value as AttentionLevel | 'All' })
            }
            className="h-10 min-w-0 flex-1 sm:flex-none sm:w-40 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
          >
            <option value="All">All levels</option>
            <option value="High">High attention</option>
            <option value="Moderate">Moderate attention</option>
            <option value="Low">Low attention</option>
          </select>
        </>
      )}

      {hasActiveFilter && (
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 h-10 px-3 text-sm font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset
        </button>
      )}
    </div>
  );
}
