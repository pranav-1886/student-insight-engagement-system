import {
  LayoutDashboard,
  Lightbulb,
  MessageSquareHeart,
  MessageSquarePlus,
  Users,
} from 'lucide-react';
import { PageRoute, Role } from '../types/sies';

interface NavItem {
  id: PageRoute;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}

const ROLE_LABELS: Record<Role, string> = {
  faculty: 'Faculty',
  senior: 'Senior',
  student: 'Student',
};

const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  faculty: [
    { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
    { id: 'academic', label: 'Academic Analysis', shortLabel: 'Analysis', icon: Users },
    { id: 'engagement', label: 'Engagement', shortLabel: 'Engage', icon: MessageSquareHeart },
    { id: 'insights', label: 'Insights', shortLabel: 'Insights', icon: Lightbulb },
  ],
  senior: [
    { id: 'engagement', label: 'Engagement', shortLabel: 'Engage', icon: MessageSquareHeart },
    { id: 'insights', label: 'Insights', shortLabel: 'Insights', icon: Lightbulb },
  ],
  student: [
    { id: 'feedback', label: 'Share Feedback', shortLabel: 'Feedback', icon: MessageSquarePlus },
  ],
};

interface NavigationProps {
  role: Role;
  onRoleChange: (role: Role) => void;
  route: PageRoute;
  onNavigate: (route: PageRoute) => void;
  userFeedbackCount: number;
}

export function DesktopSidebar({
  role,
  onRoleChange,
  route,
  onNavigate,
  userFeedbackCount,
}: NavigationProps) {
  const navItems = NAV_BY_ROLE[role];
  const activeRoute = route === 'student-detail' ? 'academic' : route;

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-slate-200 z-30">
      <div className="px-6 py-5 border-b border-slate-100">
        <button
          type="button"
          onClick={() => onNavigate(navItems[0].id)}
          className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          <span className="block font-display text-xl font-bold tracking-tight text-slate-900">
            SIES
          </span>
          <span className="block text-xs text-slate-500 mt-0.5 leading-snug">
            Student Insight &amp; Engagement
          </span>
        </button>
      </div>

      {/* Role switcher (demo view switch, not security) */}
      <div className="px-5 pt-5 pb-3">
        <p className="text-xs font-medium text-slate-500 mb-2">View as (demo)</p>
        <div
          className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg"
          role="group"
          aria-label="Switch demo view role"
        >
          {(['faculty', 'senior', 'student'] as Role[]).map((r) => {
            const active = role === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => onRoleChange(r)}
                aria-pressed={active}
                className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {ROLE_LABELS[r]}
              </button>
            );
          })}
        </div>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1" aria-label="Primary navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors text-left whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isActive
                  ? 'bg-blue-50 text-blue-800'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-slate-100 text-xs text-slate-500 space-y-1.5 leading-relaxed">
        <p className="font-medium text-slate-700">Rule-based insights</p>
        <p>
          Demo mode using seeded college data. Submitted feedback stays only in this browser.
        </p>
        {userFeedbackCount > 0 && (
          <p className="font-mono tabular-nums text-blue-700">
            {userFeedbackCount} saved local {userFeedbackCount === 1 ? 'entry' : 'entries'}
          </p>
        )}
      </div>
    </aside>
  );
}

export function MobileTopBar({
  role,
  onRoleChange,
  onNavigate,
}: Pick<NavigationProps, 'role' | 'onRoleChange' | 'onNavigate'>) {
  const firstRoute = NAV_BY_ROLE[role][0].id;
  return (
    <header className="lg:hidden sticky top-0 z-30 h-12 bg-white/95 backdrop-blur border-b border-slate-200 px-3 flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => onNavigate(firstRoute)}
        className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-1"
      >
        SIES
      </button>

      <div className="flex items-center gap-2 min-w-0">
        <label htmlFor="mobile-role-switch" className="text-xs text-slate-500 whitespace-nowrap shrink-0">
          View as
        </label>
        <select
          id="mobile-role-switch"
          value={role}
          onChange={(e) => onRoleChange(e.target.value as Role)}
          className="h-8 px-2 text-xs font-medium bg-slate-100 border border-slate-200 rounded-md text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <option value="faculty">Faculty</option>
          <option value="senior">Senior</option>
          <option value="student">Student</option>
        </select>
      </div>
    </header>
  );
}

export function MobileBottomNav({
  role,
  route,
  onNavigate,
}: Pick<NavigationProps, 'role' | 'route' | 'onNavigate'>) {
  const navItems = NAV_BY_ROLE[role];
  if (navItems.length <= 1) return null;

  const activeRoute = route === 'student-detail' ? 'academic' : route;

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 pb-safe"
    >
      <div
        className={`grid h-14 ${
          navItems.length === 4 ? 'grid-cols-4' : 'grid-cols-2'
        }`}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                isActive ? 'text-blue-700' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
