import React from 'react';
import { 
  Sparkles, 
  Play, 
  ArrowRight, 
  Users, 
  FileCheck, 
  Target, 
  FileText, 
  Mail, 
  Folder, 
  Calendar, 
  Download, 
  MoreVertical, 
  Layers, 
  CheckCircle2, 
  ShieldCheck, 
  Cpu 
} from 'lucide-react';
import { ThreeScene } from './ThreeScene';
import { User } from '../types';

interface LandingPageProps {
  currentUser: User | null;
  onNavigate: (tab: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  stats: {
    totalResumes: number;
    totalCoverLetters: number;
    totalDocuments: number;
    lastUpdated: string;
  };
}

export const LandingPage: React.FC<LandingPageProps> = ({
  currentUser,
  onNavigate,
  onOpenAuth,
  stats,
}) => {
  return (
    <div className="w-full min-h-screen text-slate-100 pb-16">
      
      {/* ═══════════════════════════════════════════════════════════
          HERO & 3D STAGE SECTION (Matches uploaded mockup)
          ═══════════════════════════════════════════════════════════ */}
      <section className="relative px-4 lg:px-12 pt-8 pb-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Hero Typography & CTA */}
          <div className="lg:col-span-5 space-y-6 z-10">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15]">
              Your Future <br />
              Starts With a <br />
              <span className="gradient-text-purple-blue">Perfect Resume.</span>
            </h1>

            <p className="text-slate-400 text-base lg:text-lg leading-relaxed max-w-lg">
              Where your skills meet intelligent technology and opportunities meet preparation.
              Generate smarter resumes, perfect cover letters, and unlock your career potential.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => {
                  if (currentUser) {
                    onNavigate('create-resume');
                  } else {
                    onOpenAuth('register');
                  }
                }}
                className="px-7 py-3.5 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold text-sm lg:text-base shadow-xl shadow-purple-600/35 hover:shadow-purple-500/60 transition-all duration-300 flex items-center gap-2 group cursor-pointer"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate('create-resume')}
                className="px-6 py-3.5 rounded-full bg-slate-900/80 hover:bg-slate-800/90 border border-slate-700/70 hover:border-purple-500/50 text-slate-200 font-semibold text-sm lg:text-base transition-all duration-300 flex items-center gap-2 shadow-lg cursor-pointer"
              >
                <div className="w-5 h-5 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <Play className="w-3 h-3 text-purple-400 fill-purple-400" />
                </div>
                <span>Create My Resume</span>
              </button>
            </div>

            {/* Social Proof Stats Row */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-purple-500/15">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-lg font-bold text-white leading-tight">10K+</div>
                  <div className="text-xs text-slate-400">Happy Users</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-lg font-bold text-white leading-tight">50K+</div>
                  <div className="text-xs text-slate-400">Resumes Created</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-lg font-bold text-white leading-tight">98%</div>
                  <div className="text-xs text-slate-400">Success Rate</div>
                </div>
              </div>
            </div>

          </div>

          {/* Center Column: 3D Holographic AI Pedestal & Interactive Stage */}
          <div className="lg:col-span-3 flex justify-center items-center relative min-h-[360px] lg:min-h-[460px]">
            {/* Ambient Lighting Background */}
            <div className="absolute inset-0 bg-radial-gradient from-purple-600/20 via-blue-600/10 to-transparent blur-3xl pointer-events-none" />
            
            {/* Holographic Glowing Pedestal */}
            <div className="relative w-full h-full flex flex-col items-center justify-center">
              {/* Three.js Canvas Scene */}
              <div className="absolute inset-0 z-0 opacity-80">
                <ThreeScene />
              </div>

              {/* Floating Hologram Overlay Badge */}
              <div className="z-10 mt-auto mb-4 px-4 py-1.5 rounded-full bg-slate-900/90 border border-purple-500/30 text-xs font-semibold text-purple-300 flex items-center gap-2 shadow-lg shadow-purple-600/20 backdrop-blur-md animate-pulse">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>AI Holographic Engine Active</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive User Dashboard Card (Matches reference image) */}
          <div className="lg:col-span-4 z-10">
            <div className="p-5 lg:p-6 rounded-3xl bg-[#0D1226]/85 backdrop-blur-2xl border border-purple-500/30 shadow-2xl shadow-purple-950/60 relative overflow-hidden group">
              
              {/* Subtle Ambient Radial Flare */}
              <div className="absolute top-0 right-0 w-48 h-48 bg-purple-600/10 rounded-full blur-2xl pointer-events-none" />

              {/* User Header & Notification Bell */}
              <div className="flex items-center justify-between pb-5 border-b border-slate-800/80">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-500 p-0.5 shadow-md">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"
                      alt="User Avatar"
                      className="w-full h-full object-cover rounded-[14px]"
                    />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                      Welcome Back, {currentUser ? currentUser.fullName : 'Rahul Sharma!'} 👋
                    </h3>
                    <p className="text-xs text-purple-300/80">Design Your Future. One Resume at a Time.</p>
                  </div>
                </div>
                
                <div className="w-8 h-8 rounded-full bg-slate-800/80 border border-purple-500/20 flex items-center justify-center text-slate-300 text-xs">
                  🔔
                </div>
              </div>

              {/* 4 Stat Cards Grid */}
              <div className="grid grid-cols-4 gap-2.5 my-4">
                <div className="p-2.5 rounded-2xl bg-slate-900/90 border border-purple-500/20 text-center">
                  <div className="w-7 h-7 mx-auto rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400 mb-1">
                    <FileText className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-sm font-bold text-white">{stats.totalResumes || 5}</div>
                  <div className="text-[10px] text-slate-400">Resumes</div>
                </div>

                <div className="p-2.5 rounded-2xl bg-slate-900/90 border border-purple-500/20 text-center">
                  <div className="w-7 h-7 mx-auto rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 mb-1">
                    <Mail className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-sm font-bold text-white">{stats.totalCoverLetters || 3}</div>
                  <div className="text-[10px] text-slate-400">Cover Letters</div>
                </div>

                <div className="p-2.5 rounded-2xl bg-slate-900/90 border border-purple-500/20 text-center">
                  <div className="w-7 h-7 mx-auto rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400 mb-1">
                    <Folder className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-sm font-bold text-white">{stats.totalDocuments || 8}</div>
                  <div className="text-[10px] text-slate-400">Documents</div>
                </div>

                <div className="p-2.5 rounded-2xl bg-slate-900/90 border border-purple-500/20 text-center">
                  <div className="w-7 h-7 mx-auto rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-400 mb-1">
                    <Calendar className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-sm font-bold text-white">{stats.lastUpdated || 'Today'}</div>
                  <div className="text-[10px] text-slate-400">Last</div>
                </div>
              </div>

              {/* Two Major Action Cards (Matches reference) */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                
                {/* Create Resume Card */}
                <div
                  onClick={() => onNavigate('create-resume')}
                  className="p-3.5 rounded-2xl bg-gradient-to-br from-purple-900/60 to-purple-800/40 border border-purple-500/40 hover:border-purple-400 cursor-pointer transition-all duration-300 hover:scale-[1.02] shadow-lg group/card"
                >
                  <div className="w-8 h-8 rounded-xl bg-purple-500/30 flex items-center justify-center text-white mb-2 group-hover/card:bg-purple-500 transition-colors">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-bold text-white flex items-center justify-between">
                    <span>Create Resume</span>
                    <ArrowRight className="w-3.5 h-3.5 text-purple-400 group-hover/card:translate-x-0.5 transition-transform" />
                  </div>
                  <div className="text-[10px] text-slate-300 mt-1 leading-snug">
                    Generate a professional resume using AI.
                  </div>
                </div>

                {/* Create Cover Letter Card */}
                <div
                  onClick={() => onNavigate('create-cover-letter')}
                  className="p-3.5 rounded-2xl bg-gradient-to-br from-blue-900/60 to-indigo-800/40 border border-blue-500/40 hover:border-blue-400 cursor-pointer transition-all duration-300 hover:scale-[1.02] shadow-lg group/card"
                >
                  <div className="w-8 h-8 rounded-xl bg-blue-500/30 flex items-center justify-center text-white mb-2 group-hover/card:bg-blue-500 transition-colors">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-bold text-white flex items-center justify-between">
                    <span>Create Cover Letter</span>
                    <ArrowRight className="w-3.5 h-3.5 text-blue-400 group-hover/card:translate-x-0.5 transition-transform" />
                  </div>
                  <div className="text-[10px] text-slate-300 mt-1 leading-snug">
                    Write a personalized cover letter.
                  </div>
                </div>

              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          BOTTOM 3-COLUMN FEATURE SHOWCASE (Exact match to mockup)
          ═══════════════════════════════════════════════════════════ */}
      <section className="px-4 lg:px-12 max-w-7xl mx-auto mt-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Box 1: How Resumate AI Works? */}
          <div className="md:col-span-4 p-6 rounded-3xl bg-[#0D1226]/80 border border-purple-500/20 backdrop-blur-xl">
            <h3 className="text-base font-bold text-white mb-5 flex items-center gap-2">
              <span>How Resumate AI Works?</span>
            </h3>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-purple-600/30 border border-purple-500/50 flex items-center justify-center text-xs font-bold text-purple-300 shrink-0 mt-0.5">
                  1
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Enter Your Details</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    Add your personal, educational and professional information.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-blue-600/30 border border-blue-500/50 flex items-center justify-center text-xs font-bold text-blue-300 shrink-0 mt-0.5">
                  2
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Let AI Work</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    Our advanced AI will create your tailored resume & cover letter.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-cyan-600/30 border border-cyan-500/50 flex items-center justify-center text-xs font-bold text-cyan-300 shrink-0 mt-0.5">
                  3
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Download & Apply</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    Get your professional documents in PDF or Word in seconds.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Box 2: Professional Resume Templates */}
          <div className="md:col-span-4 p-6 rounded-3xl bg-[#0D1226]/80 border border-purple-500/20 backdrop-blur-xl flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white mb-2">
                Professional Resume Templates
              </h3>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                Choose from stunning templates designed for maximum recruiter impact.
              </p>

              <button
                onClick={() => onNavigate('templates')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300 text-xs font-semibold transition-all mb-4 cursor-pointer"
              >
                <span>Explore Templates</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Fanned out layered mini template visual */}
            <div className="relative h-28 flex items-center justify-center overflow-hidden">
              <div className="w-36 h-28 rounded-lg bg-slate-800 border border-slate-700 p-2 shadow-lg -rotate-6 transform translate-x-4">
                <div className="w-6 h-6 rounded-full bg-purple-500/30 mb-1" />
                <div className="w-16 h-1.5 bg-slate-600 rounded mb-1" />
                <div className="w-24 h-1 bg-slate-700 rounded" />
              </div>

              <div className="w-36 h-28 rounded-lg bg-slate-900 border border-purple-500/50 p-2 shadow-2xl z-10">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <div className="w-5 h-5 rounded-full bg-blue-500/40 flex items-center justify-center text-[8px] font-bold text-white">JD</div>
                  <span className="text-[9px] font-bold text-white">John Doe</span>
                </div>
                <div className="w-20 h-1 bg-purple-400 rounded mb-1.5" />
                <div className="space-y-1">
                  <div className="w-28 h-1 bg-slate-700 rounded" />
                  <div className="w-24 h-1 bg-slate-700 rounded" />
                  <div className="w-20 h-1 bg-slate-700 rounded" />
                </div>
              </div>

              <div className="w-36 h-28 rounded-lg bg-slate-800 border border-slate-700 p-2 shadow-lg rotate-6 transform -translate-x-4">
                <div className="w-16 h-1.5 bg-slate-600 rounded mb-1" />
                <div className="w-24 h-1 bg-slate-700 rounded" />
              </div>
            </div>
          </div>

          {/* Box 3: My Documents (Matches reference image) */}
          <div className="md:col-span-4 p-6 rounded-3xl bg-[#0D1226]/80 border border-purple-500/20 backdrop-blur-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">My Documents</h3>
              <button 
                onClick={() => onNavigate('my-documents')}
                className="text-xs text-purple-400 hover:text-purple-300 font-semibold"
              >
                View All →
              </button>
            </div>

            <div className="space-y-2.5">
              
              <div 
                onClick={() => onNavigate('my-documents')}
                className="p-2.5 rounded-xl bg-slate-900/90 border border-purple-500/20 hover:border-purple-400/50 flex items-center justify-between transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-white">Software Developer Resume</h5>
                    <p className="text-[10px] text-slate-400">Updated: Today</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-slate-400">
                  <button className="p-1 hover:text-white" title="Download">
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <MoreVertical className="w-3.5 h-3.5" />
                </div>
              </div>

              <div 
                onClick={() => onNavigate('my-documents')}
                className="p-2.5 rounded-xl bg-slate-900/90 border border-purple-500/20 hover:border-purple-400/50 flex items-center justify-between transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-white">Marketing Cover Letter</h5>
                    <p className="text-[10px] text-slate-400">Updated: Yesterday</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-slate-400">
                  <button className="p-1 hover:text-white" title="Download">
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <MoreVertical className="w-3.5 h-3.5" />
                </div>
              </div>

              <div 
                onClick={() => onNavigate('my-documents')}
                className="p-2.5 rounded-xl bg-slate-900/90 border border-purple-500/20 hover:border-purple-400/50 flex items-center justify-between transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-white">Data Scientist Resume</h5>
                    <p className="text-[10px] text-slate-400">Updated: 2 days ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-slate-400">
                  <button className="p-1 hover:text-white" title="Download">
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <MoreVertical className="w-3.5 h-3.5" />
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          BOTTOM GLOWING BADGES RIBBON (Matches mockup)
          ═══════════════════════════════════════════════════════════ */}
      <footer className="mt-12 px-4 lg:px-12 max-w-7xl mx-auto">
        <div className="py-4 px-6 rounded-2xl bg-slate-900/60 border border-purple-500/20 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-6">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Cpu className="w-4 h-4 text-purple-400" />
              <span>Powered by Advanced AI</span>
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <FileCheck className="w-4 h-4 text-blue-400" />
              <span>ATS Friendly</span>
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Secure & Private</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-purple-300 font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Design Your Future. One Resume at a Time.</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
