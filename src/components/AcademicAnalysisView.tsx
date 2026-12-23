import { ArrowUpDown, ChevronRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FilterState, StudentWithAnalysis } from '../types/sies';
import { filterStudents } from '../lib/rules';
import { EmptyState } from './EmptyState';
import { FilterBar } from './FilterBar';
import { LevelIndicator } from './LevelIndicator';

interface AcademicAnalysisViewProps {
  students: StudentWithAnalysis[];
  filters: FilterState;
  onFiltersChange: (next: FilterState) => void;
  onSelectStudent: (id: string) => void;
}

type SortKey = 'attention' | 'name' | 'attendance' | 'assignments' | 'internals';

const LEVEL_RANK = { High: 3, Moderate: 2, Low: 1 };

export function AcademicAnalysisView({
  students,
  filters,
  onFiltersChange,
  onSelectStudent,
}: AcademicAnalysisViewProps) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('attention');
  const [sortAsc, setSortAsc] = useState(false);

  const filtered = useMemo(() => {
    const base = filterStudents(students, filters, search);
    const sorted = [...base].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'attention') {
        cmp = LEVEL_RANK[a.attentionLevel] - LEVEL_RANK[b.attentionLevel];
        if (cmp === 0) cmp = a.flags.length - b.flags.length;
        if (cmp === 0) cmp = b.attendanceLatest - a.attendanceLatest;
      } else if (sortKey === 'name') {
        cmp = a.name.localeCompare(b.name);
      } else if (sortKey === 'attendance') {
        cmp = a.attendanceLatest - b.attendanceLatest;
      } else if (sortKey === 'assignments') {
        cmp = a.assignmentsSubmitted - b.assignmentsSubmitted;
      } else if (sortKey === 'internals') {
        cmp = a.internalAvg - b.internalAvg;
      }
      return sortAsc ? cmp : -cmp;
    });
    return sorted;
  }, [students, filters, search, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(key === 'name');
    }
  };

  const resetAll = () => {
    setSearch('');
    onFiltersChange({ department: 'All', semester: 'All', level: 'All' });
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-medium text-slate-500 mb-1">
          Faculty · Individual academic indicators
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Academic Analysis
        </h1>
      </div>

      {/* Search + Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="student-search" className="sr-only">
            Search students by name or ID
          </label>
          <input
            id="student-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name or ID..."
            className="w-full h-10 pl-9 pr-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          />
        </div>

        <FilterBar
          filters={filters}
          onChange={onFiltersChange}
          showLevelFilter
          onReset={resetAll}
        />

        <p className="text-xs text-slate-500 tabular-nums">
          Showing {filtered.length} of {students.length} fictional students. Select any row to inspect trends, rule flags, and suggested next steps.
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="w-5 h-5" />}
          title="No matching students found"
          description="No students matched your current search term and filters. Adjust the criteria or reset filters to see the full list."
          actionLabel="Clear search and filters"
          onAction={resetAll}
        />
      ) : (
        <>
          {/* Desktop / Tablet dense table */}
          <div className="hidden md:block bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => handleSort('name')}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Student
                        <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="py-3 px-3">Department</th>
                    <th className="py-3 px-3 text-right">Sem</th>
                    <th className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('attendance')}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Attendance
                        <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('assignments')}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Assign.
                        <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('internals')}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Internal avg
                        <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="py-3 px-3 text-right">Prev. exam</th>
                    <th className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => handleSort('attention')}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Attention
                        <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.map((s) => (
                    <tr
                      key={s.id}
                      onClick={() => onSelectStudent(s.id)}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectStudent(s.id);
                        }
                      }}
                      className="hover:bg-blue-50/40 cursor-pointer transition-colors focus-visible:outline-none focus-visible:bg-blue-50"
                    >
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{s.name}</div>
                        <div className="font-mono text-xs text-slate-500 tabular-nums">
                          {s.id}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-700">{s.department}</td>
                      <td className="py-3 px-3 text-right font-mono text-slate-700 tabular-nums">
                        {s.semester}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        <span className={s.attendanceLatest < 75 ? 'text-red-700 font-medium' : 'text-slate-800'}>
                          {s.attendanceLatest}%
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          {s.attendanceDelta > 0 ? `+${s.attendanceDelta}` : s.attendanceDelta} pts
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        <span className={s.assignmentsSubmitted < 70 ? 'text-red-700 font-medium' : 'text-slate-800'}>
                          {s.assignmentsSubmitted}%
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        <span className={s.internalAvg < 50 ? 'text-red-700 font-medium' : 'text-slate-800'}>
                          {s.internalAvg}%
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs text-slate-700 tabular-nums">
                        {s.finalExam === null ? (
                          <span className="font-sans text-slate-500">Not yet held</span>
                        ) : (
                          `${s.finalExam}%`
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <LevelIndicator level={s.attentionLevel} />
                            <span className="block text-[11px] text-slate-500 mt-0.5 tabular-nums">
                              {s.flags.length} {s.flags.length === 1 ? 'flag' : 'flags'}
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile card list (works cleanly down to 320px) */}
          <div className="md:hidden space-y-2.5">
            {filtered.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectStudent(s.id)}
                className="w-full text-left bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-slate-900 truncate">{s.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      <span className="font-mono tabular-nums">{s.id}</span> · {s.department} · Sem {s.semester}
                    </div>
                  </div>
                  <LevelIndicator level={s.attentionLevel} />
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-slate-100 text-xs">
                  <div>
                    <span className="block text-slate-500">Attendance</span>
                    <span className={`font-mono font-medium tabular-nums ${s.attendanceLatest < 75 ? 'text-red-700' : 'text-slate-900'}`}>
                      {s.attendanceLatest}%
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-500">Assign.</span>
                    <span className={`font-mono font-medium tabular-nums ${s.assignmentsSubmitted < 70 ? 'text-red-700' : 'text-slate-900'}`}>
                      {s.assignmentsSubmitted}%
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-500">Internals</span>
                    <span className={`font-mono font-medium tabular-nums ${s.internalAvg < 50 ? 'text-red-700' : 'text-slate-900'}`}>
                      {s.internalAvg}%
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
