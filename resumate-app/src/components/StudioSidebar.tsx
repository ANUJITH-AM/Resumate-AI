import React from 'react';
import {
  Sparkles,
  LayoutDashboard,
  FileText,
  Mail,
  Gauge,
  Layers,
  FolderOpen,
  User as UserIcon,
  LogOut,
  LogIn,
} from 'lucide-react';
import { User } from '../types';

interface StudioSidebarProps {
  currentUser: User | null;
  activeTab: string;
  onNavigate: (tab: string) => void;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
  onLogout: () => void;
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'create-resume', label: 'Resumes', icon: FileText },
  { id: 'create-cover-letter', label: 'Cover letters', icon: Mail },
  { id: 'ats', label: 'ATS analyzer', icon: Gauge },
  { id: 'templates', label: 'Templates', icon: Layers },
  { id: 'documents', label: 'Saved docs', icon: FolderOpen },
];

export const StudioSidebar: React.FC<StudioSidebarProps> = ({
  currentUser,
  activeTab,
  onNavigate,
  onOpenAuth,
  onOpenProfile,
  onLogout,
}) => {
  const displayName = currentUser?.fullName || 'Guest Studio';
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-[260px] flex-col border-r border-purple-500/20 bg-[#0c1038]/95 px-5 py-7 backdrop-blur-xl shadow-sm lg:flex">
        <button
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 text-left"
        >
          <img
            src="/resumate-logo.jpg"
            alt="Resumate AI"
            className="h-9 w-9 rounded-xl object-cover shadow-md ring-1 ring-blue-100"
          />
          <span className="font-heading text-[15px] font-bold tracking-tight text-slate-100">
            Resumate <span className="text-gradient">AI</span>
          </span>
        </button>

        <nav className="mt-9 flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`group nav-3d flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-left font-medium ${
                  active
                    ? 'bg-purple-500/18 text-purple-200 ring-1 ring-purple-400/25 shadow-lg shadow-purple-950/20'
                    : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                }`}
              >
                <Icon
                  size={17}
                  className={
                    active
                      ? 'text-purple-300'
                      : 'text-slate-500 group-hover:text-slate-300'
                  }
                />
                {item.label}
                {active && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-fuchsia-400" />
                )}
              </button>
            );
          })}

          {currentUser && (
            <button
              onClick={onOpenProfile}
              className="group nav-3d flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-left font-medium text-slate-400 hover:bg-white/[0.05] hover:text-slate-100"
            >
              <UserIcon size={17} className="text-slate-400 group-hover:text-slate-700" />
              Profile
            </button>
          )}
        </nav>

        {/* Bottom User Card */}
        <div className="mt-6 rounded-2xl border border-purple-500/20 bg-white/[0.035] p-3.5">
          {currentUser ? (
            <>
              <div
                onClick={onOpenProfile}
                className="flex items-center gap-2.5 cursor-pointer"
              >
                <span className="pulse-ring relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-sky-500 text-xs font-semibold text-white">
                  {initials || 'RS'}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-slate-100">
                    {displayName}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {currentUser.email}
                  </p>
                </div>
              </div>
              <button
                onClick={onLogout}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-purple-400/20 bg-white/[0.04] py-1.5 text-[12px] font-medium text-slate-300 transition hover:border-purple-400/40 hover:bg-purple-500/10 hover:text-white"
              >
                <LogOut size={13} /> Sign out
              </button>
            </>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 py-2 text-[12px] font-semibold text-white shadow-md shadow-purple-600/20 transition hover:brightness-110"
            >
              <LogIn size={14} /> Sign in / Get started
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Sticky Top Header */}
      <div className="sticky top-0 z-30 border-b border-purple-500/20 bg-[#0c1038]/95 backdrop-blur-xl lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2"
          >
            <img
              src="/resumate-logo.jpg"
              alt="Resumate AI"
              className="h-8 w-8 rounded-lg object-cover ring-1 ring-blue-100"
            />
            <span className="font-heading text-sm font-bold text-slate-900">
              Resumate <span className="text-gradient">AI</span>
            </span>
          </button>
          {currentUser ? (
            <button
              onClick={onLogout}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:text-blue-600"
              title="Sign out"
            >
              <LogOut size={15} />
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
            >
              Sign in
            </button>
          )}
        </div>
        <div className="flex gap-1.5 overflow-x-auto px-4 pb-2.5">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-medium transition ${
                  active ? 'bg-blue-600 text-white' : 'text-slate-600 bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};
