import React, { useState, useEffect } from 'react';
import { AmbientBackground } from './components/AmbientBackground';
import { StudioSidebar } from './components/StudioSidebar';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { ResumeBuilder } from './components/ResumeBuilder';
import { CoverLetterBuilder } from './components/CoverLetterBuilder';
import { TemplateGallery } from './components/TemplateGallery';
import { MyDocuments } from './components/MyDocuments';
import { ATSAnalyzer } from './components/ATSAnalyzer';
import { AuthModal } from './components/AuthModal';
import { UserProfileModal } from './components/UserProfileModal';
import { DocumentPreviewModal } from './components/DocumentPreviewModal';

import { 
  initDB, 
  getCurrentUser,
  verifySession,
  logoutUser, 
  fetchUserWorkspace,
  saveResume, 
  deleteResume, 
  saveCoverLetter, 
  deleteCoverLetter 
} from './services/db';

import { User, ResumeData, CoverLetterData, UserActivity } from './types';

export function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => getCurrentUser());
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Document Management States
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [coverLetters, setCoverLetters] = useState<CoverLetterData[]>([]);
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [stats, setStats] = useState({
    totalResumes: 0,
    totalCoverLetters: 0,
    totalDocuments: 0,
    lastUpdated: 'No activity yet',
  });

  // Active Document for Editing or Previewing
  const [editingResume, setEditingResume] = useState<ResumeData | null>(null);
  const [editingCoverLetter, setEditingCoverLetter] = useState<CoverLetterData | null>(null);
  const [previewModal, setPreviewModal] = useState<{
    isOpen: boolean;
    type: 'resume' | 'coverLetter';
    resumeData?: ResumeData | null;
    coverLetterData?: CoverLetterData | null;
  }>({
    isOpen: false,
    type: 'resume',
  });

  const loadUserData = async () => {
    try {
      const ws = await fetchUserWorkspace();
      setResumes(ws.resumes);
      setCoverLetters(ws.coverLetters);
      setActivities(ws.activities);
      setStats(ws.stats);
    } catch {
      setCurrentUser(null);
      setResumes([]);
      setCoverLetters([]);
      setActivities([]);
    }
  };

  // Verify backend session on mount / refresh
  useEffect(() => {
    let mounted = true;
    initDB();
    (async () => {
      const verified = await verifySession();
      if (!mounted) return;
      setCurrentUser(verified);
      if (verified) {
        await loadUserData();
      } else {
        setResumes([]);
        setCoverLetters([]);
        setActivities([]);
      }
      if (mounted) setIsAuthChecking(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleAuthSuccess = async (user: User) => {
    setCurrentUser(user);
    setIsAuthOpen(false);
    setActiveTab('dashboard');
    await loadUserData();
  };

  const handleLogout = async () => {
    await logoutUser();
    setCurrentUser(null);
    setIsProfileOpen(false);
    setPreviewModal({ isOpen: false, type: 'resume' });
    setResumes([]);
    setCoverLetters([]);
    setActivities([]);
    setStats({
      totalResumes: 0,
      totalCoverLetters: 0,
      totalDocuments: 0,
      lastUpdated: 'No activity yet',
    });
    setEditingResume(null);
    setEditingCoverLetter(null);
    setActiveTab('dashboard');
    setAuthMode('login');
  };

  const handleNavigate = (tab: string, extraData?: any) => {
    if (!currentUser) {
      setAuthMode('login');
      setIsAuthOpen(true);
      return;
    }

    if (extraData && tab === 'create-resume') {
      setEditingResume(extraData);
    } else if (tab === 'create-resume') {
      setEditingResume(null);
    }

    if (extraData && tab === 'create-cover-letter') {
      setEditingCoverLetter(extraData);
    } else if (tab === 'create-cover-letter') {
      setEditingCoverLetter(null);
    }

    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveResume = async (resumeData: Partial<ResumeData>) => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }
    await saveResume(resumeData, currentUser.id);
    await loadUserData();
    setActiveTab('dashboard');
  };

  const handleDeleteResume = async (id: string) => {
    if (!currentUser) return;
    if (confirm('Are you sure you want to delete this resume?')) {
      await deleteResume(id, currentUser.id);
      await loadUserData();
    }
  };

  const handleSaveCoverLetter = async (letterData: Partial<CoverLetterData>) => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }
    await saveCoverLetter(letterData, currentUser.id);
    await loadUserData();
    setActiveTab('dashboard');
  };

  const handleDeleteCoverLetter = async (id: string) => {
    if (!currentUser) return;
    if (confirm('Are you sure you want to delete this cover letter?')) {
      await deleteCoverLetter(id, currentUser.id);
      await loadUserData();
    }
  };

  const handleSelectTemplate = (templateId: string, color: string) => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }
    if (editingResume) {
      setEditingResume({
        ...editingResume,
        templateId,
        accentColor: color,
      });
    } else {
      setEditingResume({
        templateId,
        accentColor: color,
      } as any);
    }
    setActiveTab('create-resume');
  };

  // Authentication-First Gate: unauthenticated users cannot access any internal page
  if (isAuthChecking) {
    return (
      <div className="relative min-h-screen text-slate-100 font-sans flex items-center justify-center">
        <AmbientBackground />
        <div className="relative z-20 flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-medium text-slate-400">Verifying your session...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="relative min-h-screen text-slate-100 font-sans selection:bg-purple-600 selection:text-white">
        <AmbientBackground />
        <AuthModal
          isOpen={true}
          standalone={true}
          initialMode={authMode}
          onClose={() => {}}
          onSuccess={handleAuthSuccess}
        />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen text-slate-100 font-sans selection:bg-purple-600 selection:text-white">
      <AmbientBackground />

      <StudioSidebar
        currentUser={currentUser}
        activeTab={activeTab}
        onNavigate={(tab) => handleNavigate(tab)}
        onOpenAuth={() => {
          setAuthMode('login');
          setIsAuthOpen(true);
        }}
        onOpenProfile={() => setIsProfileOpen(true)}
        onLogout={handleLogout}
      />

      {/* ── Main View Switcher (lg:pl-[260px]) ─────────────────── */}
      <main className="relative z-10 lg:pl-[260px]">
        <div className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
        {activeTab === 'home' && (
          <LandingPage
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onOpenAuth={(mode) => {
              setAuthMode(mode);
              setIsAuthOpen(true);
            }}
            stats={stats}
          />
        )}

        {activeTab === 'dashboard' && (
          currentUser ? (
            <Dashboard
              currentUser={currentUser}
              resumes={resumes}
              coverLetters={coverLetters}
              activities={activities}
              stats={stats}
              onNavigate={handleNavigate}
              onPreviewResume={(res) => setPreviewModal({ isOpen: true, type: 'resume', resumeData: res })}
              onPreviewCoverLetter={(cl) => setPreviewModal({ isOpen: true, type: 'coverLetter', coverLetterData: cl })}
              onDeleteResume={handleDeleteResume}
              onDeleteCoverLetter={handleDeleteCoverLetter}
              onOpenProfile={() => setIsProfileOpen(true)}
            />
          ) : (
            <div className="glass holo rounded-3xl p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-5 mt-8">
              <h1 className="font-heading text-3xl font-bold text-white">
                Sign in to your <span className="text-gradient">Resumate AI</span> workspace
              </h1>
              <p className="text-sm text-slate-400 max-w-md mx-auto">
                Create a free personal account or sign in with your email and password. Every user has private, isolated storage for resumes and cover letters.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setIsAuthOpen(true);
                  }}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 text-white text-sm font-semibold shadow-[0_0_24px_rgba(124,58,237,0.45)] transition hover:brightness-110"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setAuthMode('register');
                    setIsAuthOpen(true);
                  }}
                  className="px-6 py-2.5 rounded-full bg-white text-slate-950 hover:bg-slate-100 text-sm font-semibold transition"
                >
                  Create Account
                </button>
              </div>
            </div>
          )
        )}

        {activeTab === 'create-resume' && (
          <ResumeBuilder
            initialResume={editingResume}
            onSave={handleSaveResume}
            onCancel={() => handleNavigate(currentUser ? 'dashboard' : 'home')}
          />
        )}

        {activeTab === 'create-cover-letter' && (
          <CoverLetterBuilder
            initialCoverLetter={editingCoverLetter}
            currentUser={currentUser}
            resumes={resumes}
            onSave={handleSaveCoverLetter}
            onCancel={() => handleNavigate(currentUser ? 'dashboard' : 'home')}
          />
        )}

        {activeTab === 'templates' && (
          <TemplateGallery
            onSelectTemplate={handleSelectTemplate}
          />
        )}

        {activeTab === 'ats' && (
          <ATSAnalyzer
            resumes={resumes}
            onApplyImprovements={(improvedSummary, sourceResume) => {
              if (sourceResume) {
                handleNavigate('create-resume', {
                  ...sourceResume,
                  career: { ...sourceResume.career, professionalSummary: improvedSummary },
                });
              } else {
                handleNavigate('create-resume', {
                  career: {
                    targetRole: '',
                    careerObjective: '',
                    professionalSummary: improvedSummary,
                    experienceLevel: 'Mid-Level',
                  },
                });
              }
            }}
          />
        )}

        {(activeTab === 'documents' || activeTab === 'my-documents') && (
          currentUser ? (
            <MyDocuments
              resumes={resumes}
              coverLetters={coverLetters}
              onEditResume={(res) => handleNavigate('create-resume', res)}
              onPreviewResume={(res) => setPreviewModal({ isOpen: true, type: 'resume', resumeData: res })}
              onDeleteResume={handleDeleteResume}
              onEditCoverLetter={(cl) => handleNavigate('create-cover-letter', cl)}
              onPreviewCoverLetter={(cl) => setPreviewModal({ isOpen: true, type: 'coverLetter', coverLetterData: cl })}
              onDeleteCoverLetter={handleDeleteCoverLetter}
              onNavigateCreateResume={() => handleNavigate('create-resume')}
              onNavigateCreateCoverLetter={() => handleNavigate('create-cover-letter')}
            />
          ) : (
            <div className="glass rounded-3xl p-8 text-center max-w-xl mx-auto space-y-4 mt-8">
              <h2 className="font-heading text-xl font-bold text-slate-900">Sign in to view your Saved Documents</h2>
              <p className="text-xs text-slate-600">Your resumes and cover letters are private to your account.</p>
              <button
                onClick={() => {
                  setAuthMode('login');
                  setIsAuthOpen(true);
                }}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
              >
                Sign In / Register
              </button>
            </div>
          )
        )}

        {/* Features Page */}
        {activeTab === 'features' && (
          <div className="max-w-6xl mx-auto px-4 py-16 space-y-12 animate-fadeIn text-center">
            <div className="space-y-3">
              <h1 className="text-4xl font-black text-white">Next-Generation AI Career Suite</h1>
              <p className="text-slate-400 max-w-xl mx-auto text-sm">
                Everything you need to bypass ATS filters, articulate technical value, and stand out in modern recruitment pipelines.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              <div className="p-6 rounded-3xl bg-[#0D1226]/80 border border-purple-500/20 space-y-3">
                <div className="text-3xl">🤖</div>
                <h3 className="text-lg font-bold text-white">Gemini 3.8 Flash AI Engine</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Converts raw job descriptions and projects into quantified bullet points (XYZ format) while respecting strict zero-hallucination rules.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-[#0D1226]/80 border border-blue-500/20 space-y-3">
                <div className="text-3xl">🎨</div>
                <h3 className="text-lg font-bold text-white">6 Tailored Templates</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Recruiter-tested typography, margins, and section pacing with instant accent color personalization.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-[#0D1226]/80 border border-cyan-500/20 space-y-3">
                <div className="text-3xl">📄</div>
                <h3 className="text-lg font-bold text-white">Instant Vector PDF Downloads</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  High-fidelity document rendering with print and export capabilities for seamless application submission.
                </p>
              </div>
            </div>

            <button
              onClick={() => handleNavigate('create-resume')}
              className="px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold text-sm shadow-xl shadow-purple-600/30"
            >
              Get Started with Resumate AI →
            </button>
          </div>
        )}

        {/* FAQ Page */}
        {activeTab === 'faq' && (
          <div className="max-w-4xl mx-auto px-4 py-16 space-y-8 animate-fadeIn">
            <div className="text-center space-y-2">
              <h1 className="text-3xl sm:text-4xl font-black text-white">Frequently Asked Questions</h1>
              <p className="text-xs sm:text-sm text-slate-400">Everything you need to know about Resumate AI</p>
            </div>

            <div className="space-y-4">
              {[
                {
                  q: 'Does Resumate AI fabricate work experience or degrees?',
                  a: 'No. Resumate AI enforces a strict zero-hallucination policy. It only enhances the facts, metrics, and technologies you provide, converting them into active-voice, professional bullet points without inventing unverified facts.'
                },
                {
                  q: 'Are the resume templates ATS-friendly?',
                  a: 'Yes. All 6 templates are designed according to ATS parsing standards: standard headers, clean hierarchy, readable fonts, and single-column text flow options that parse smoothly in Workday, Taleo, and Greenhouse.'
                },
                {
                  q: 'Can I download both PDF and Word formats?',
                  a: 'Yes. Resumate AI generates high-resolution vector PDFs and standard Word format documents ready for submission to recruiters.'
                },
                {
                  q: 'Is my data private and secure?',
                  a: 'Yes. Your resumes, cover letters, and personal credentials are tied exclusively to your authenticated account and stored safely in your personal vault.'
                }
              ].map((item, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-slate-900/80 border border-purple-500/20 space-y-2">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <span className="text-purple-400 font-mono">Q:</span> {item.q}
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed pl-6">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      </main>

      {/* ── Modals ──────────────────────────────────────────────── */}
      <AuthModal
        isOpen={isAuthOpen}
        initialMode={authMode}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      <UserProfileModal
        isOpen={isProfileOpen}
        user={currentUser}
        onClose={() => setIsProfileOpen(false)}
        onUpdate={(updated) => setCurrentUser(updated)}
        onLogout={handleLogout}
      />

      <DocumentPreviewModal
        isOpen={previewModal.isOpen}
        type={previewModal.type}
        resumeData={previewModal.resumeData}
        coverLetterData={previewModal.coverLetterData}
        onClose={() => setPreviewModal({ ...previewModal, isOpen: false })}
        onEdit={() => {
          setPreviewModal({ ...previewModal, isOpen: false });
          if (previewModal.type === 'resume' && previewModal.resumeData) {
            handleNavigate('create-resume', previewModal.resumeData);
          } else if (previewModal.type === 'coverLetter' && previewModal.coverLetterData) {
            handleNavigate('create-cover-letter', previewModal.coverLetterData);
          }
        }}
      />

    </div>
  );
}

export default App;
