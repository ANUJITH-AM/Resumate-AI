import React, { useEffect, useRef, useState } from 'react';
import {
  FileText,
  Mail,
  Sparkles,
  ArrowUpRight,
  ArrowRight,
  Layers,
  User as UserIcon,
  FolderOpen,
  Gauge,
  Eye,
  Trash2,
} from 'lucide-react';
import { User, ResumeData, CoverLetterData, UserActivity } from '../types';

interface DashboardProps {
  currentUser: User | null;
  resumes: ResumeData[];
  coverLetters: CoverLetterData[];
  activities: UserActivity[];
  stats: {
    totalResumes: number;
    totalCoverLetters: number;
    totalDocuments: number;
    lastUpdated: string;
  };
  onNavigate: (tab: string, extraData?: any) => void;
  onPreviewResume: (resume: ResumeData) => void;
  onPreviewCoverLetter: (cl: CoverLetterData) => void;
  onDeleteResume: (id: string) => void;
  onDeleteCoverLetter: (id: string) => void;
  onOpenProfile?: () => void;
}

const STACK_CARDS = [
  { z: 92, y: -16, ry: -13, rz: -3.5, blur: 'backdrop-blur-md' },
  { z: 46, y: 6, ry: -9, rz: -1.5, blur: 'backdrop-blur-sm' },
  { z: 0, y: 28, ry: -5, rz: 0, blur: 'backdrop-blur-[2px]' },
];

function useTilt3D<T extends HTMLElement>({ max = 10, scale = 1.02, perspective = 900 } = {}) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rx = ((0.5 - y) * max * 2).toFixed(2);
      const ry = ((x - 0.5) * max * 2).toFixed(2);
      el.style.transform = `perspective(${perspective}px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(${scale},${scale},${scale})`;
      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    };

    const onLeave = () => {
      el.style.transform = '';
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, [max, scale, perspective]);

  return ref;
}

const AnimatedNumber: React.FC<{ value: number | string; duration?: number }> = ({
  value,
  duration = 900,
}) => {
  const isNum = typeof value === 'number' && Number.isFinite(value);
  const [display, setDisplay] = useState<number | string>(isNum ? 0 : value);

  useEffect(() => {
    if (!isNum) {
      setDisplay(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const target = Number(value);
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, isNum, duration]);

  return <>{display}</>;
};

export const Dashboard: React.FC<DashboardProps> = ({
  currentUser,
  resumes,
  coverLetters,
  activities,
  stats,
  onNavigate,
  onPreviewResume,
  onPreviewCoverLetter,
  onDeleteResume,
  onDeleteCoverLetter,
  onOpenProfile,
}) => {
  const heroStackRef = useTilt3D<HTMLDivElement>({ max: 9, scale: 1.02, perspective: 1100 });
  const firstName = currentUser?.fullName?.split(' ')[0] || '';

  const statCards = [
    {
      label: 'Resumes',
      value: stats.totalResumes,
      hint: stats.totalResumes ? 'Ready to download' : 'None created yet',
      icon: FileText,
      tone: 'from-[hsl(268_96%_64%)] to-[hsl(292_90%_62%)]',
      delay: 0,
    },
    {
      label: 'Cover letters',
      value: stats.totalCoverLetters,
      hint: stats.totalCoverLetters ? 'Saved and editable' : 'None written yet',
      icon: Mail,
      tone: 'from-[hsl(186_96%_58%)] to-[hsl(200_92%_56%)]',
      delay: 80,
    },
    {
      label: 'Templates',
      value: 10,
      hint: '10 distinct layouts',
      icon: Layers,
      tone: 'from-[hsl(42_96%_62%)] to-[hsl(20_92%_60%)]',
      delay: 160,
    },
    {
      label: 'Saved documents',
      value: stats.totalDocuments,
      hint: 'Everything you keep',
      icon: Sparkles,
      tone: 'from-[hsl(158_74%_52%)] to-[hsl(172_76%_48%)]',
      delay: 240,
    },
  ];

  const quickActions = [
    {
      tab: 'create-resume',
      label: 'New resume',
      desc: 'AI-written, ATS-ready',
      icon: FileText,
      tone: 'from-[hsl(268_96%_64%)] to-[hsl(292_90%_62%)]',
    },
    {
      tab: 'create-cover-letter',
      label: 'Cover letter',
      desc: 'Tailored to a job post',
      icon: Mail,
      tone: 'from-[hsl(186_96%_58%)] to-[hsl(210_92%_56%)]',
    },
    {
      tab: 'ats',
      label: 'ATS check',
      desc: 'Score against a role',
      icon: Gauge,
      tone: 'from-[hsl(42_96%_62%)] to-[hsl(20_92%_60%)]',
    },
    {
      tab: 'templates',
      label: 'Templates',
      desc: '10 distinct designs',
      icon: Layers,
      tone: 'from-[hsl(158_74%_52%)] to-[hsl(175_76%_48%)]',
    },
  ];

  const savedDocs = [
    ...resumes.slice(0, 3).map((r) => ({
      id: `r-${r.id}`,
      kind: 'Resume',
      title: r.title || r.personal?.fullName || 'Untitled Resume',
      meta: (r.templateId || 'modern_professional').replace(/[-_]/g, ' '),
      onOpen: () => onPreviewResume(r),
      onEdit: () => onNavigate('create-resume', r),
      onDelete: () => onDeleteResume(r.id),
    })),
    ...coverLetters.slice(0, 3).map((c) => ({
      id: `c-${c.id}`,
      kind: 'Cover letter',
      title: c.companyName || 'Target Company',
      meta: `${c.jobTitle || 'Role'} · ${c.tone}`,
      onOpen: () => onPreviewCoverLetter(c),
      onEdit: () => onNavigate('create-cover-letter', c),
      onDelete: () => onDeleteCoverLetter(c.id),
    })),
  ].slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Hero Card (.glass.holo.rounded-3xl) */}
      <section className="glass holo relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#145BDB] opacity-30 blur-[80px] drift" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-[#38BDF8] opacity-15 blur-[80px] drift-slow" />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="fade-up">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] text-slate-300 backdrop-blur">
              <Sparkles size={12} className="text-[hsl(186_96%_68%)]" /> AI resume studio
            </span>

            <h1 className="mt-4 font-heading text-[30px] font-semibold leading-[1.08] tracking-tight text-white sm:text-[40px]">
              {firstName ? `${firstName}, let’s build` : 'Let’s build'}
              <br />
              <span className="text-gradient text-glow">your next opportunity.</span>
            </h1>

            <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-slate-300/90">
              Where your skills meet intelligent technology and opportunities meet preparation.
              Generate smarter resumes, perfect cover letters, and unlock your career potential.
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                onClick={() => onNavigate('create-resume')}
                className="group inline-flex items-center gap-2 rounded-full bg-[#145BDB] px-5 py-2.5 text-[13px] font-semibold text-white shadow-[0_12px_35px_-10px_rgba(20,91,219,0.75)] transition hover:-translate-y-0.5 hover:bg-[#1E68F0]"
              >
                <FileText size={15} /> Create a resume
                <ArrowUpRight
                  size={14}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </button>

              <button
                onClick={() => onNavigate('create-cover-letter')}
                className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] text-[#080B12] px-5 py-2.5 text-[13px] font-semibold shadow-md transition hover:-translate-y-0.5 hover:bg-[#F1F5F9]"
              >
                <Mail size={15} /> Write a cover letter
              </button>
            </div>

            {onOpenProfile && !firstName && (
              <button
                onClick={onOpenProfile}
                className="fade-up mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11.5px] text-slate-300 transition hover:border-white/25 hover:text-white"
              >
                <UserIcon size={12} /> Add your name to be greeted by it
              </button>
            )}
          </div>

          {/* 3 Stacked 3D Floating Glass Resume Cards */}
          <div className="scene relative hidden h-[300px] lg:block">
            <div ref={heroStackRef} className="preserve-3d relative z-10 h-full w-full">
              <div className="float-slower relative grid h-full w-full place-items-center">
                {STACK_CARDS.map((card, idx) => (
                  <div
                    key={card.z}
                    className={`absolute h-[230px] w-[180px] rounded-[20px] border border-violet-400/25 bg-gradient-to-br from-[#17152e]/95 via-[#0e0d1d]/95 to-[#1f1642]/90 shadow-[0_30px_60px_-20px_rgba(109,40,217,0.6),inset_0_1px_0_rgba(255,255,255,0.18)] ${card.blur}`}
                    style={{
                      transform: `translate3d(${idx * 14 - 14}px, ${card.y}px, ${card.z}px) rotateX(9deg) rotateY(${card.ry}deg) rotateZ(${card.rz}deg)`,
                      opacity: 1 - idx * 0.08,
                    }}
                  >
                    <div className="grid-lines absolute inset-0 rounded-[20px] opacity-40" />
                    <div className="relative flex h-full flex-col p-5">
                      <div className="flex items-center gap-2.5">
                        <span className="h-7 w-7 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 shadow-[0_0_18px_rgba(124,58,237,0.7)]" />
                        <span className="flex-1 space-y-1.5">
                          <span className="block h-[4px] w-[52%] rounded-full bg-white/75" />
                          <span className="block h-[3px] w-[34%] rounded-full bg-violet-400/75" />
                        </span>
                      </div>
                      <span className="mt-4 block h-px w-full bg-white/15" />
                      <div className="mt-4 space-y-[7px]">
                        <span className="block h-[3px] w-full rounded-full bg-white/45" />
                        <span className="block h-[3px] w-[86%] rounded-full bg-white/30" />
                        <span className="block h-[3px] w-[64%] rounded-full bg-white/20" />
                      </div>
                      <div className="mt-auto flex gap-1.5">
                        <span className="h-[6px] w-12 rounded-full bg-violet-500/60" />
                        <span className="h-[6px] w-8 rounded-full bg-indigo-400/60" />
                        <span className="h-[6px] w-10 rounded-full bg-white/20" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Stat Cards Row */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s) => {
          const Icon = s.icon;
          return (
            <StatCard
              key={s.label}
              label={s.label}
              value={s.value}
              hint={s.hint}
              icon={Icon}
              tone={s.tone}
              delay={s.delay}
            />
          );
        })}
      </section>

      {/* 2-Column Middle Grid: Recent activity + Quick actions */}
      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="glass fade-up rounded-2xl p-5" style={{ animationDelay: '300ms' }}>
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-[15px] font-semibold text-white">Recent activity</h2>
            <span className="text-[11px] text-slate-500">
              {activities.length ? 'Latest first' : ''}
            </span>
          </div>

          {activities.length === 0 ? (
            <p className="mt-6 rounded-xl border border-dashed border-white/10 px-4 py-8 text-center text-[12px] text-slate-500">
              Your generations and document saves will show up here.
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {activities.slice(0, 5).map((act) => (
                <li
                  key={act.id}
                  className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/[0.06] text-[hsl(270_95%_80%)]">
                    <Sparkles size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] text-slate-100">{act.description || 'Workspace activity'}</p>
                    <p className="truncate text-[11px] text-slate-500">
                      {(act.activityType || 'activity').replace(/_/g, ' ').toLowerCase()}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-500">
                    {act.createdAt ? new Date(act.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    }) : 'Today'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="glass fade-up rounded-2xl p-5" style={{ animationDelay: '380ms' }}>
          <h2 className="font-heading text-[15px] font-semibold text-white">Quick actions</h2>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {quickActions.map((act) => (
              <QuickActionCard
                key={act.tab}
                action={act}
                onClick={() => onNavigate(act.tab)}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

const StatCard: React.FC<{
  label: string;
  value: number | string;
  hint: string;
  icon: React.ComponentType<{ size?: number }>;
  tone: string;
  delay: number;
}> = ({ label, value, hint, icon: Icon, tone, delay }) => {
  const ref = useTilt3D<HTMLDivElement>({ max: 12, scale: 1.03 });
  return (
    <div className="fade-up h-full" style={{ animationDelay: `${delay}ms` }}>
      <div
        ref={ref}
        className="group glass card-3d holo relative h-full overflow-hidden rounded-2xl p-5"
      >
        <span className="card-spot" />
        <span className="sheen" />
        <div
          className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br opacity-30 blur-2xl transition-opacity duration-500 group-hover:opacity-70 ${tone}`}
        />
        <div className="relative flex items-start justify-between">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400">
            {label}
          </p>
          <span
            className={`grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br text-white shadow-[0_10px_24px_-10px_hsl(268_96%_60%)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-[-10deg] ${tone}`}
          >
            <Icon size={15} />
          </span>
        </div>
        <p className="relative mt-4 font-heading text-3xl font-semibold text-white">
          <AnimatedNumber value={value} />
        </p>
        <p className="relative mt-1 text-[12px] text-slate-400">{hint}</p>
      </div>
    </div>
  );
};

const QuickActionCard: React.FC<{
  action: {
    label: string;
    desc: string;
    icon: React.ComponentType<{ size?: number }>;
    tone: string;
  };
  onClick: () => void;
}> = ({ action, onClick }) => {
  const ref = useTilt3D<HTMLButtonElement>({ max: 12, scale: 1.03 });
  const Icon = action.icon;
  return (
    <button
      ref={ref}
      onClick={onClick}
      className="group glass-soft card-3d relative block w-full overflow-hidden rounded-2xl p-3.5 text-left"
    >
      <span className="sheen" />
      <span
        className={`relative grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br text-white ${action.tone}`}
      >
        <Icon size={15} />
      </span>
      <p className="relative mt-2.5 flex items-center gap-1 text-[13px] font-medium text-white">
        {action.label}
        <ArrowRight
          size={12}
          className="opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-70"
        />
      </p>
      <p className="relative text-[11px] text-slate-400">{action.desc}</p>
    </button>
  );
};
