/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { SEEDED_FEEDBACK, SEEDED_STUDENTS } from './data/seedData';
import { analyzeStudent, filterStudents } from './lib/rules';
import { clearUserFeedback, loadUserFeedback, saveUserFeedback } from './lib/storage';
import {
  FeedbackEntry,
  FilterState,
  PageRoute,
  Role,
  StudentWithAnalysis,
} from './types/sies';
import { AcademicAnalysisView } from './components/AcademicAnalysisView';
import { DashboardView } from './components/DashboardView';
import { EngagementView } from './components/EngagementView';
import { FeedbackFormView } from './components/FeedbackFormView';
import { InsightsView } from './components/InsightsView';
import {
  DesktopSidebar,
  MobileBottomNav,
  MobileTopBar,
} from './components/Navigation';
import { StudentDetailView } from './components/StudentDetailView';

export default function App() {
  const [role, setRole] = useState<Role>('faculty');
  const [route, setRoute] = useState<PageRoute>('dashboard');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    department: 'All',
    semester: 'All',
    level: 'All',
  });
  const [userFeedback, setUserFeedback] = useState<FeedbackEntry[]>(() => loadUserFeedback());

  useEffect(() => {
    saveUserFeedback(userFeedback);
  }, [userFeedback]);

  const analyzedStudents: StudentWithAnalysis[] = useMemo(
    () => SEEDED_STUDENTS.map(analyzeStudent),
    []
  );

  // Dashboard & Insights use department + semester filters (ignore table's attention level filter)
  const cohortFilteredStudents = useMemo(
    () =>
      filterStudents(analyzedStudents, {
        department: filters.department,
        semester: filters.semester,
        level: 'All',
      }),
    [analyzedStudents, filters.department, filters.semester]
  );

  const allFeedback: FeedbackEntry[] = useMemo(
    () => [...SEEDED_FEEDBACK, ...userFeedback],
    [userFeedback]
  );

  const selectedStudent = useMemo(
    () => analyzedStudents.find((s) => s.id === selectedStudentId) ?? null,
    [analyzedStudents, selectedStudentId]
  );

  const handleRoleChange = (nextRole: Role) => {
    setRole(nextRole);
    setSelectedStudentId(null);
    if (nextRole === 'faculty') {
      setRoute('dashboard');
    } else if (nextRole === 'senior') {
      setRoute('engagement');
    } else {
      setRoute('feedback');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleNavigate = (nextRoute: PageRoute) => {
    setRoute(nextRoute);
    if (nextRoute !== 'student-detail') {
      setSelectedStudentId(null);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectStudent = (id: string) => {
    setSelectedStudentId(id);
    setRoute('student-detail');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleAddFeedback = (entry: FeedbackEntry) => {
    setUserFeedback((prev) => [...prev, entry]);
  };

  const handleClearUserFeedback = () => {
    clearUserFeedback();
    setUserFeedback([]);
  };

  const showMobileBottomNav = role !== 'student';

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-slate-900">
      <DesktopSidebar
        role={role}
        onRoleChange={handleRoleChange}
        route={route}
        onNavigate={handleNavigate}
        userFeedbackCount={userFeedback.length}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <MobileTopBar
          role={role}
          onRoleChange={handleRoleChange}
          onNavigate={handleNavigate}
        />

        <main
          className={`flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 ${
            showMobileBottomNav ? 'pb-24 lg:pb-10' : 'pb-10'
          }`}
        >
          {role === 'faculty' && route === 'dashboard' && (
            <DashboardView
              students={cohortFilteredStudents}
              allStudentsCount={analyzedStudents.length}
              feedback={allFeedback}
              filters={filters}
              onFiltersChange={setFilters}
              onSelectStudent={handleSelectStudent}
              onNavigate={handleNavigate}
            />
          )}

          {role === 'faculty' && route === 'academic' && (
            <AcademicAnalysisView
              students={analyzedStudents}
              filters={filters}
              onFiltersChange={setFilters}
              onSelectStudent={handleSelectStudent}
            />
          )}

          {role === 'faculty' && route === 'student-detail' && selectedStudent && (
            <StudentDetailView
              student={selectedStudent}
              onBack={() => handleNavigate('academic')}
            />
          )}

          {(role === 'faculty' || role === 'senior') && route === 'engagement' && (
            <EngagementView
              role={role}
              feedback={allFeedback}
              filters={filters}
              onFiltersChange={setFilters}
              onNavigate={handleNavigate}
            />
          )}

          {(role === 'faculty' || role === 'senior') && route === 'insights' && (
            <InsightsView
              role={role}
              students={cohortFilteredStudents}
              feedback={allFeedback}
              filters={filters}
              onFiltersChange={setFilters}
            />
          )}

          {role === 'student' && (
            <FeedbackFormView
              onSubmitFeedback={handleAddFeedback}
              userFeedbackCount={userFeedback.length}
              onClearUserFeedback={handleClearUserFeedback}
              onViewAsSenior={() => handleRoleChange('senior')}
            />
          )}
        </main>
      </div>

      <MobileBottomNav role={role} route={route} onNavigate={handleNavigate} />
    </div>
  );
}
