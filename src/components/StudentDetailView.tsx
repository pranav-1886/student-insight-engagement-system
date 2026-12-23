import { ArrowLeft, CheckCircle2 } from 'lucide-react';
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
import { MONTHS, StudentWithAnalysis } from '../types/sies';
import { LevelIndicator } from './LevelIndicator';

interface StudentDetailViewProps {
  student: StudentWithAnalysis;
  onBack: () => void;
}

export function StudentDetailView({ student, onBack }: StudentDetailViewProps) {
  const attendanceData = MONTHS.map((month, idx) => ({
    month,
    Attendance: student.monthlyAttendance[idx] ?? 0,
  }));

  const assessmentsData = [
    { name: 'Assignments', score: student.assignmentsSubmitted, color: '#475569' },
    { name: 'Internal 1', score: student.internal1, color: '#1D4ED8' },
    { name: 'Internal 2', score: student.internal2, color: '#1D4ED8' },
    { name: 'Internal avg', score: student.internalAvg, color: '#0F766E' },
    ...(student.finalExam !== null
      ? [{ name: 'Prev. exam', score: student.finalExam, color: '#B45309' }]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Academic Analysis
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {student.name}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              <span className="font-mono tabular-nums">{student.id}</span> · {student.department} · Semester {student.semester}
            </p>
          </div>
          <LevelIndicator level={student.attentionLevel} showSuffix />
        </div>
      </div>

      {/* Numeric summary strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Attendance (Dec)</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {student.attendanceLatest}%
          </p>
          <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
            6-mo avg {student.attendanceAvg}% ({student.attendanceDelta > 0 ? `+${student.attendanceDelta}` : student.attendanceDelta} pts)
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Assignments submitted</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {student.assignmentsSubmitted}%
          </p>
          <p className="mt-0.5 text-xs text-slate-600">Threshold: 70%</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Internal average</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {student.internalAvg}%
          </p>
          <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
            Test 1: {student.internal1}% · Test 2: {student.internal2}%
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Previous final exam</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {student.finalExam === null ? '—' : `${student.finalExam}%`}
          </p>
          <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
            {student.finalExam === null
              ? 'Not yet held (Semester 1)'
              : student.examGap !== null && student.examGap > 0
              ? `${Math.round(student.examGap)} pts below internal avg`
              : `${Math.abs(Math.round(student.examGap ?? 0))} pts above internal avg`}
          </p>
        </div>
      </section>

      {/* Trend charts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <h2 className="text-base font-semibold text-slate-900">
            6-month attendance trend
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Dashed line shows the 75% attendance threshold
          </p>
          <div className="h-56 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={attendanceData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[35, 100]}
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
                  formatter={(v: unknown) => [`${v}%`, 'Attendance']}
                />
                <ReferenceLine
                  y={75}
                  stroke="#B45309"
                  strokeDasharray="4 4"
                  label={{ value: '75%', position: 'insideTopRight', fill: '#B45309', fontSize: 11 }}
                />
                <Line
                  type="monotone"
                  dataKey="Attendance"
                  stroke="#1D4ED8"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#1D4ED8', strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <h2 className="text-base font-semibold text-slate-900">
            Assessment breakdown
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            {student.finalExam === null
              ? 'Semester 1: previous final exam not yet held'
              : 'Comparison across coursework, internals, and previous exam'}
          </p>
          <div className="h-56 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={assessmentsData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#334155', fontSize: 11 }}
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
                  cursor={{ fill: '#F1F5F9' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#CBD5E1',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(v: unknown) => [`${v}%`, 'Score']}
                />
                <ReferenceLine y={50} stroke="#64748B" strokeDasharray="3 3" />
                <Bar dataKey="score" radius={[6, 6, 0, 0]} maxBarSize={42}>
                  {assessmentsData.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Triggered Rule Flags & Suggested Next Steps */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Rule-based attention flags ({student.flags.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Next steps focus strictly on academic support and never assume personal circumstances.
          </p>
        </div>

        {student.flags.length === 0 ? (
          <div className="flex items-start gap-3 p-4 bg-emerald-50/70 border border-emerald-200/70 rounded-lg text-sm text-emerald-900">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">No attention flags triggered</p>
              <p className="text-emerald-800/90 mt-0.5 leading-relaxed">
                Attendance, assignments, internal assessments, and previous exam gap (where applicable) are currently within threshold ranges.
              </p>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {student.flags.map((flag) => (
              <li key={flag.code} className="py-4 first:pt-1 last:pb-1 space-y-2">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-mono text-xs font-semibold text-slate-900">
                    Rule {flag.code}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-sm font-semibold text-slate-900">{flag.label}</span>
                </div>
                <p className="text-sm text-slate-800 tabular-nums">{flag.detail}</p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  <span className="font-medium text-blue-800">Suggested next step: </span>
                  {flag.nextStep}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
