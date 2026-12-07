import React from 'react';
import {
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
      {/* Desktop Fixed Left Sidebar (260px — Deep Black #080B12 + Electric Blue #145BDB) */}
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-[260px] flex-col border-r border-[#145BDB]/20 bg-[#080B12]/90 px-5 py-7 backdrop-blur-xl lg:flex">
        <button
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 text-left"
        >
          <img
            src="/resumate-logo.jpg"
            alt="Resumate AI"
            className="h-9 w-9 rounded-xl object-cover shadow-[0_0_24px_rgba(20,91,219,0.5)] ring-1 ring-white/15"
          />
          <span className="font-heading text-[15px] font-semibold tracking-tight text-white">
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
                className={`group nav-3d flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-left ${
                  active
                    ? 'bg-gradient-to-r from-[#145BDB]/35 to-[#0D1B35]/60 text-white ring-1 ring-[#145BDB]/60 shadow-[0_0_22px_rgba(20,91,219,0.28)]'
                    : 'text-[#F1F5F9]/70 hover:bg-[#0D1B35]/60 hover:text-white'
                }`}
              >
                <Icon
                  size={17}
                  className={
                    active
                      ? 'text-[#60A5FA]'
                      : 'text-slate-400 group-hover:text-white'
                  }
                />
                {item.label}
                {active && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#145BDB] shadow-[0_0_8px_#145BDB]" />
                )}
              </button>
            );
          })}

          {currentUser && (
            <button
              onClick={onOpenProfile}
              className="group nav-3d flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-left text-slate-400 hover:bg-white/5 hover:text-white"
            >
              <UserIcon size={17} className="text-slate-500 group-hover:text-slate-200" />
              Profile
            </button>
          )}
        </nav>

        {/* Bottom User Card */}
        <div className="mt-6 rounded-2xl border border-[#145BDB]/25 bg-[#0D1B35]/65 p-3.5">
          {currentUser ? (
            <>
              <div
                onClick={onOpenProfile}
                className="flex items-center gap-2.5 cursor-pointer"
              >
                <span className="pulse-ring relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#145BDB] text-xs font-semibold text-white">
                  {initials || 'RS'}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-white">
                    {displayName}
                  </p>
                  <p className="truncate text-[11px] text-[#F1F5F9]/65">
                    {currentUser.email}
                  </p>
                </div>
              </div>
              <button
                onClick={onLogout}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[#145BDB]/30 py-1.5 text-[12px] text-[#F1F5F9] transition hover:border-[#145BDB] hover:bg-[#145BDB]/20 hover:text-white"
              >
                <LogOut size={13} /> Sign out
              </button>
            </>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#145BDB] py-2 text-[12px] font-semibold text-white shadow-[0_0_24px_rgba(20,91,219,0.5)] transition hover:brightness-110"
            >
              <LogIn size={14} /> Sign in / Get started
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Sticky Top Header */}
      <div className="sticky top-0 z-30 border-b border-[#145BDB]/20 bg-[#080B12]/90 backdrop-blur-xl lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2"
          >
            <img
              src="/resumate-logo.jpg"
              alt="Resumate AI"
              className="h-8 w-8 rounded-lg object-cover ring-1 ring-white/15"
            />
            <span className="font-heading text-sm font-semibold text-white">
              Resumate <span className="text-gradient">AI</span>
            </span>
          </button>
          {currentUser ? (
            <button
              onClick={onLogout}
              className="rounded-lg border border-white/10 p-2 text-slate-300"
              title="Sign out"
            >
              <LogOut size={15} />
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white"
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
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] transition ${
                  active ? 'bg-[#145BDB] text-white' : 'text-[#F1F5F9]/70'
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
