import React from 'react';
import {
  BarChart3,
  LayoutDashboard,
  Lock,
  Shield,
  Users,
} from 'lucide-react';
import type { AppView, SecuritySettings } from '../types';
import anuragEmblem from '../assets/images/anurag_app_emblem_1798375260543.jpg';

interface SidebarNavProps {
  activeView: AppView;
  pendingCount: number;
  settings: SecuritySettings;
  onNavigate: (view: AppView) => void;
  onLockApp: () => void;
}

const NAV_ITEMS: {
  id: AppView;
  label: string;
  mobileLabel: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Home', icon: LayoutDashboard },
  { id: 'customers', label: 'Customers', mobileLabel: 'Customers', icon: Users },
  { id: 'reports', label: 'Reports & Export', mobileLabel: 'Reports', icon: BarChart3 },
  { id: 'security', label: 'Roles & Security', mobileLabel: 'Security', icon: Shield },
];

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeView,
  pendingCount,
  settings,
  onNavigate,
  onLockApp,
}) => {
  const isNavActive = (id: AppView) =>
    activeView === id || (id === 'customers' && activeView === 'customer-detail');

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#0B1B34] text-white lg:flex">
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-5">
          <img
            src={anuragEmblem}
            alt="ANURAG logo"
            referrerPolicy="no-referrer"
            className="h-10 w-10 shrink-0 rounded-lg object-cover ring-1 ring-white/15"
          />
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-extrabold tracking-tight text-white">
              {settings.appName}
            </p>
            <p className="truncate text-[11px] font-medium tracking-wider text-emerald-300">
              {settings.businessName}
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = isNavActive(id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#15803D] text-white'
                    : 'text-slate-200 hover:bg-[#13284A] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  {label}
                </span>
                {id === 'customers' && pendingCount > 0 && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active ? 'text-emerald-100' : 'text-amber-300'
                    }`}
                  >
                    {pendingCount} due
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 px-2">
            <p className="truncate text-sm font-semibold text-white">
              {settings.activeUserName}
            </p>
            <p className="text-xs text-slate-300">
              {settings.activeRole === 'OWNER' ? 'Owner · Full Access' : 'Staff · Limited Delete'}
            </p>
          </div>
          <button
            type="button"
            onClick={onLockApp}
            className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Lock Ledger
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar (64px height, keeps total fixed chrome < 15% of 844px) */}
      <nav
        aria-label="Mobile navigation"
        className="no-print fixed right-0 bottom-0 left-0 z-30 grid h-16 grid-cols-4 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden"
      >
        {NAV_ITEMS.map(({ id, mobileLabel, icon: Icon }) => {
          const active = isNavActive(id);
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors ${
                active ? 'text-[#15803D]' : 'text-slate-500 hover:text-[#0B1B34]'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="truncate">{mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
