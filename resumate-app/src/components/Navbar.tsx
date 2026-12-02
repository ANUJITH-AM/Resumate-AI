import React from 'react';
import { Sparkles, User as UserIcon, LogOut, LayoutDashboard, FileText, Mail } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  currentUser: User | null;
  activeTab: string;
  onNavigate: (tab: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeTab,
  onNavigate,
  onOpenAuth,
  onLogout,
}) => {
  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-[#070913]/80 border-b border-purple-500/15 py-3 px-4 lg:px-12 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo */}
        <div 
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-600/30 group-hover:shadow-purple-500/50 transition-all duration-300">
            <span className="text-xl font-black text-white tracking-tighter">R✦</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-extrabold text-white tracking-tight flex items-center gap-1">
              Resumate <span className="text-purple-400">AI</span>
            </span>
          </div>
        </div>

        {/* Central Nav Capsule Menu (matches reference image) */}
        <nav className="hidden md:flex items-center gap-1 px-4 py-1.5 rounded-full bg-slate-900/90 border border-purple-500/20 shadow-inner">
          <button
            onClick={() => onNavigate('home')}
            className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all duration-200 ${
              activeTab === 'home'
                ? 'text-white bg-purple-600/30 border border-purple-500/40 shadow-sm shadow-purple-500/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            Home
          </button>
          
          <button
            onClick={() => onNavigate('templates')}
            className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all duration-200 ${
              activeTab === 'templates'
                ? 'text-white bg-purple-600/30 border border-purple-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            Templates
          </button>

          <button
            onClick={() => onNavigate('features')}
            className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all duration-200 ${
              activeTab === 'features'
                ? 'text-white bg-purple-600/30 border border-purple-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            Features
          </button>

          <button
            onClick={() => onNavigate('faq')}
            className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all duration-200 ${
              activeTab === 'faq'
                ? 'text-white bg-purple-600/30 border border-purple-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            FAQ
          </button>

          {currentUser && (
            <button
              onClick={() => onNavigate('dashboard')}
              className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all duration-200 ${
                activeTab === 'dashboard'
                  ? 'text-white bg-purple-600/30 border border-purple-500/40'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              Dashboard
            </button>
          )}
        </nav>

        {/* Right Actions: Login & Get Started Buttons */}
        <div className="flex items-center gap-3">
          {currentUser ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigate('dashboard')}
                className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-purple-500/30 hover:border-purple-400 text-sm text-slate-200 transition-all"
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center text-xs font-bold text-white">
                  {currentUser.fullName.charAt(0)}
                </div>
                <span className="font-medium max-w-[120px] truncate">{currentUser.fullName}</span>
              </button>

              <button
                onClick={() => onNavigate('create-resume')}
                className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold text-sm shadow-lg shadow-purple-600/30 hover:shadow-purple-600/50 transition-all duration-300 flex items-center gap-1.5"
              >
                <FileText className="w-4 h-4" />
                <span className="hidden sm:inline">New Resume</span>
              </button>

              <button
                onClick={onLogout}
                title="Log Out"
                className="p-2 rounded-full bg-slate-900/80 border border-slate-700/60 hover:bg-red-500/10 hover:border-red-500/40 text-slate-400 hover:text-red-400 transition-all"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => onOpenAuth('login')}
                className="px-4 py-2 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-700/60 hover:border-purple-500/50 text-slate-200 text-sm font-medium transition-all"
              >
                Login
              </button>
              
              <button
                onClick={() => onOpenAuth('register')}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold text-sm shadow-lg shadow-purple-600/30 hover:shadow-purple-500/50 transition-all duration-300 flex items-center gap-1"
              >
                Get Started →
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
