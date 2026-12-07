import React, { useState } from 'react';
import {
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Save,
  Download,
  Eye,
  Plus,
  Trash2,
  CheckCircle2,
  Palette,
  GraduationCap,
  BookOpen,
  Building2,
  Calendar,
  User,
  Mail,
  Phone,
  MapPin,
  Link2,
  Globe,
  Target,
  Briefcase,
  Code2,
  FolderGit2,
  Trophy,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ResumeData, EducationEntry, ExperienceEntry, ProjectEntry } from '../types';
import { generateResumeEnhancements } from '../services/gemini';
import { RESUME_TEMPLATES } from '../data/templates';
import { ResumePaper } from './ResumePaper';
import { downloadResumeDocx } from '../utils/exportDocx';
import { exportElementToPdf } from '../utils/exportPdf';

interface ResumeBuilderProps {
  initialResume?: ResumeData | null;
  onSave: (resume: Partial<ResumeData>) => void;
  onCancel: () => void;
}

export const ResumeBuilder: React.FC<ResumeBuilderProps> = ({
  initialResume,
  onSave,
  onCancel,
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [activeTemplate, setActiveTemplate] = useState(
    initialResume?.templateId || 'professional_single_column'
  );
  const [accentColor, setAccentColor] = useState(
    initialResume?.accentColor || '#111827'
  );
  const [title, setTitle] = useState(
    initialResume?.title || 'My Professional Resume'
  );

  // Form State
  const [personal, setPersonal] = useState(
    initialResume?.personal || {
      fullName: '',
      email: '',
      phone: '',
      address: '',
      linkedin: '',
      github: '',
      portfolio: '',
    }
  );

  const [career, setCareer] = useState(
    initialResume?.career || {
      targetRole: '',
      careerObjective: '',
      professionalSummary: '',
      experienceLevel: 'Fresher / Entry Level',
    }
  );

  const [education, setEducation] = useState<EducationEntry[]>(
    initialResume?.education || [
      {
        id: 'edu_1',
        institution: '',
        degree: 'B.Tech',
        department: '',
        graduationYear: '',
        cgpa: '',
      },
    ]
  );

  const [experience, setExperience] = useState<ExperienceEntry[]>(
    initialResume?.experience || []
  );

  const [skills, setSkills] = useState({
    programmingLanguages: initialResume?.skills?.programmingLanguages?.join(', ') || '',
    frameworks: initialResume?.skills?.frameworks?.join(', ') || '',
    tools: initialResume?.skills?.tools?.join(', ') || '',
    technical: initialResume?.skills?.technical?.join(', ') || '',
    soft: initialResume?.skills?.soft?.join(', ') || '',
  });

  const [projects, setProjects] = useState<ProjectEntry[]>(
    initialResume?.projects || [
      {
        id: 'proj_1',
        title: '',
        description: '',
        technologies: '',
        url: '',
        achievements: '',
      },
    ]
  );

  const [additional, setAdditional] = useState({
    certifications: initialResume?.additional?.certifications?.join('\n') || '',
    internships: initialResume?.additional?.internships?.join('\n') || '',
    awards: initialResume?.additional?.awards?.join('\n') || '',
    languages: initialResume?.additional?.languages?.join(', ') || '',
    codingPlatforms: initialResume?.additional?.codingPlatforms || '',
  });

  const steps = [
    { num: 1, label: 'Personal Information', subtitle: 'Tell us how recruiters can reach you', icon: User },
    { num: 2, label: 'Career Objective', subtitle: 'Define your target role and summary', icon: Target },
    { num: 3, label: 'Education', subtitle: 'Tell us about your educational background', icon: GraduationCap },
    { num: 4, label: 'Experience', subtitle: 'Highlight internships and work history', icon: Briefcase },
    { num: 5, label: 'Projects', subtitle: 'Showcase your engineering and creative builds', icon: FolderGit2 },
    { num: 6, label: 'Skills', subtitle: 'List your languages, frameworks, and tools', icon: Code2 },
    { num: 7, label: 'Achievements', subtitle: 'Add certifications, awards, and coding platforms', icon: Trophy },
  ];

  const activeStepMeta = steps.find((s) => s.num === currentStep) || steps[0];
  const ActiveStepIcon = activeStepMeta.icon;

  const buildLiveResumeData = (): ResumeData => ({
    id: initialResume?.id || 'live',
    userId: initialResume?.userId || '',
    title,
    templateId: activeTemplate,
    accentColor,
    personal,
    career,
    education,
    experience,
    skills: {
      programmingLanguages: skills.programmingLanguages.split(',').map((s) => s.trim()).filter(Boolean),
      frameworks: skills.frameworks.split(',').map((s) => s.trim()).filter(Boolean),
      tools: skills.tools.split(',').map((s) => s.trim()).filter(Boolean),
      technical: skills.technical.split(',').map((s) => s.trim()).filter(Boolean),
      soft: skills.soft.split(',').map((s) => s.trim()).filter(Boolean),
    },
    projects,
    additional: {
      certifications: additional.certifications.split(/[\n,]/).map((s) => s.trim()).filter(Boolean),
      internships: additional.internships.split(/[\n,]/).map((s) => s.trim()).filter(Boolean),
      awards: additional.awards.split(/[\n,]/).map((s) => s.trim()).filter(Boolean),
      languages: additional.languages.split(',').map((s) => s.trim()).filter(Boolean),
      codingPlatforms: additional.codingPlatforms.trim(),
    },
    createdAt: initialResume?.createdAt || '',
    updatedAt: '',
  });

  const handleAIGenerate = async () => {
    setIsGeneratingAI(true);
    try {
      const partialData = buildLiveResumeData();
      const aiResult = await generateResumeEnhancements(partialData);

      if (aiResult.summary) {
        setCareer((prev) => ({
          ...prev,
          professionalSummary: aiResult.summary,
          careerObjective: aiResult.objective || prev.careerObjective,
        }));
      }

      if (aiResult.improvedExperience?.length) {
        setExperience((prev) =>
          prev.map((exp) => {
            const match = aiResult.improvedExperience.find((ie) => ie.id === exp.id);
            if (match && match.bullets.length > 0) {
              return { ...exp, responsibilities: match.bullets.join('\n') };
            }
            return exp;
          })
        );
      }

      if (aiResult.improvedProjects?.length) {
        setProjects((prev) =>
          prev.map((proj) => {
            const match = aiResult.improvedProjects.find((ip) => ip.id === proj.id);
            if (match && match.bullets.length > 0) {
              return { ...proj, description: match.bullets.join('\n') };
            }
            return proj;
          })
        );
      }

      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    } catch (e) {
      console.error('AI Generation error:', e);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleSaveProgress = () => {
    onSave(buildLiveResumeData());
  };

  const handleDownloadPDF = async () => {
    try {
      await exportElementToPdf(
        'resume-live-preview',
        `${personal.fullName || 'Resume'}_Resume.pdf`,
        false
      );
    } catch (err) {
      console.error('PDF export error:', err);
    }
  };

  return (
    <div className="space-y-5 fade-up">
      {/* ── Top Cinematic Banner ─────────────────────────────────────────── */}
      <div className="glass holo relative overflow-hidden rounded-3xl px-6 py-5">
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-44 w-72 rounded-full bg-purple-600/25 blur-3xl" />

        <div className="relative flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* Left Title + Tagline */}
          <div className="space-y-1">
            <button
              onClick={onCancel}
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white font-medium mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
            </button>
            <div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="font-heading text-2xl sm:text-3xl font-semibold text-white bg-transparent border-b border-transparent hover:border-white/20 focus:border-cyan-400 focus:outline-none w-full max-w-md"
              />
            </div>
            <p className="text-xs sm:text-sm font-medium">
              <span className="text-fuchsia-400">Build.</span>{' '}
              <span className="text-indigo-300">Customize.</span>{' '}
              <span className="text-cyan-300">Stand Out.</span>
            </p>
          </div>

          {/* Center Floating Holographic 3D Resume Card Accent */}
          <div className="hidden xl:flex items-center justify-center relative px-4">
            <div className="relative w-16 h-20 rounded-xl border border-cyan-300/40 bg-gradient-to-br from-purple-500/30 to-cyan-500/25 shadow-[0_0_30px_rgba(56,189,248,0.45)] rotate-[-8deg] float-slower p-2 flex flex-col justify-between">
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-300/90" />
                <span className="h-1 flex-1 rounded-full bg-white/70" />
              </div>
              <div className="space-y-1">
                <span className="block h-1 w-full rounded-full bg-white/50" />
                <span className="block h-1 w-4/5 rounded-full bg-white/40" />
                <span className="block h-1 w-3/5 rounded-full bg-cyan-300/50" />
              </div>
            </div>
          </div>

          {/* Right Action Pills */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleAIGenerate}
              disabled={isGeneratingAI}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] text-white font-semibold text-xs sm:text-sm shadow-[0_0_28px_rgba(99,102,241,0.65)] hover:brightness-110 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isGeneratingAI ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>GENERATING...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>GENERATE MY RESUME</span>
                </>
              )}
            </button>

            <button
              onClick={handleSaveProgress}
              className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white font-medium text-xs transition flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5 text-purple-300" />
              <span>Save</span>
            </button>

            <button
              onClick={handleDownloadPDF}
              className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white font-medium text-xs transition flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-cyan-300" />
              <span>PDF</span>
            </button>

            <button
              onClick={() => downloadResumeDocx(buildLiveResumeData())}
              className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white font-medium text-xs transition flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-indigo-300" />
              <span>DOCX</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Connected 7-Step Horizontal Stepper Bar ──────────────────────── */}
      <div className="glass rounded-2xl px-4 py-4 overflow-x-auto">
        <div className="min-w-[680px] relative flex items-start justify-between px-4">
          {steps.map((st, idx) => {
            const isCompleted = currentStep > st.num;
            const isActive = currentStep === st.num;
            return (
              <div key={st.num} className="relative flex-1 flex flex-col items-center">
                {/* Connector line to next step */}
                {idx < steps.length - 1 && (
                  <div
                    className={`absolute top-4 left-1/2 w-full h-[2px] -z-0 transition-colors ${
                      currentStep > st.num ? 'bg-emerald-400' : 'bg-white/15'
                    }`}
                  />
                )}

                <button
                  onClick={() => setCurrentStep(st.num)}
                  className="relative z-10 flex flex-col items-center group cursor-pointer"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isCompleted
                        ? 'bg-emerald-500 text-slate-950 shadow-[0_0_16px_rgba(16,185,129,0.5)]'
                        : isActive
                        ? 'bg-gradient-to-br from-cyan-400 to-blue-600 text-white shadow-[0_0_24px_rgba(56,189,248,0.85)] ring-4 ring-cyan-400/25 scale-110'
                        : 'bg-[#121633] text-slate-300 border border-white/20 group-hover:border-purple-400/60'
                    }`}
                  >
                    {isCompleted ? <Check className="w-4 h-4 stroke-[3]" /> : st.num}
                  </div>
                  <span
                    className={`mt-2 text-[11px] font-medium text-center max-w-[90px] leading-tight ${
                      isActive
                        ? 'text-white font-semibold'
                        : isCompleted
                        ? 'text-emerald-300'
                        : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  >
                    {st.label}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Main Two-Column Split: Left Glass Form & Right Live Preview ──── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Glass Form Card */}
        <div className="lg:col-span-5 glass holo rounded-3xl p-6 space-y-6">
          {/* Active Step Header */}
          <div className="flex items-center gap-3 pb-4 border-b border-white/10">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500/35 to-cyan-500/25 border border-indigo-400/40 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.35)]">
              <ActiveStepIcon className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-semibold text-white">
                {activeStepMeta.label}
              </h2>
              <p className="text-xs text-slate-400">{activeStepMeta.subtitle}</p>
            </div>
          </div>

          {/* STEP 1: PERSONAL INFORMATION */}
          {currentStep === 1 && (
            <div className="space-y-3.5">
              <IconInput
                label="Full Name *"
                icon={User}
                value={personal.fullName}
                onChange={(v) => setPersonal({ ...personal, fullName: v })}
                placeholder="Enter your full name"
              />
              <IconInput
                label="Email Address *"
                icon={Mail}
                type="email"
                value={personal.email}
                onChange={(v) => setPersonal({ ...personal, email: v })}
                placeholder="Enter your email address"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <IconInput
                  label="Phone Number"
                  icon={Phone}
                  value={personal.phone}
                  onChange={(v) => setPersonal({ ...personal, phone: v })}
                  placeholder="Enter your phone number"
                />
                <IconInput
                  label="Location"
                  icon={MapPin}
                  value={personal.address}
                  onChange={(v) => setPersonal({ ...personal, address: v })}
                  placeholder="City, Country"
                />
              </div>
              <IconInput
                label="LinkedIn URL"
                icon={Link2}
                value={personal.linkedin}
                onChange={(v) => setPersonal({ ...personal, linkedin: v })}
                placeholder="linkedin.com/in/username"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <IconInput
                  label="GitHub URL"
                  icon={Code2}
                  value={personal.github || ''}
                  onChange={(v) => setPersonal({ ...personal, github: v })}
                  placeholder="github.com/username"
                />
                <IconInput
                  label="Portfolio Website"
                  icon={Globe}
                  value={personal.portfolio}
                  onChange={(v) => setPersonal({ ...personal, portfolio: v })}
                  placeholder="yourportfolio.com"
                />
              </div>
            </div>
          )}

          {/* STEP 2: CAREER OBJECTIVE */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <IconInput
                label="Target Job Role *"
                icon={Target}
                value={career.targetRole}
                onChange={(v) => setCareer({ ...career, targetRole: v })}
                placeholder="e.g. AI/ML & Full-Stack Engineer"
              />
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Experience Level
                </label>
                <select
                  value={career.experienceLevel}
                  onChange={(e) => setCareer({ ...career, experienceLevel: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1026] border border-indigo-400/25 text-white text-xs focus:border-cyan-400 focus:outline-none"
                >
                  <option>Fresher / Entry Level</option>
                  <option>1–2 Years</option>
                  <option>3–5 Years</option>
                  <option>5–10 Years</option>
                  <option>10+ Years / Senior</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Professional Summary
                </label>
                <textarea
                  rows={4}
                  value={career.professionalSummary}
                  onChange={(e) => setCareer({ ...career, professionalSummary: e.target.value })}
                  placeholder="Write a brief summary or click GENERATE MY RESUME to let Gemini refine it..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1026] border border-indigo-400/25 text-white text-xs focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Career Objective
                </label>
                <textarea
                  rows={2}
                  value={career.careerObjective}
                  onChange={(e) => setCareer({ ...career, careerObjective: e.target.value })}
                  placeholder="Immediate career goal..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1026] border border-indigo-400/25 text-white text-xs focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* STEP 3: EDUCATION */}
          {currentStep === 3 && (
            <div className="space-y-4">
              {education.map((edu, idx) => (
                <div
                  key={edu.id}
                  className="p-4 rounded-2xl bg-white/[0.03] border border-indigo-400/20 space-y-3"
                >
                  {education.length > 1 && (
                    <div className="flex justify-between items-center text-[11px] font-semibold text-cyan-300">
                      <span>Education #{idx + 1}</span>
                      <button
                        onClick={() => setEducation(education.filter((e) => e.id !== edu.id))}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <IconInput
                    label="Degree / Qualification *"
                    icon={GraduationCap}
                    value={edu.degree}
                    onChange={(v) => {
                      const next = [...education];
                      next[idx].degree = v;
                      setEducation(next);
                    }}
                    placeholder="B.Tech / M.S. / B.Sc"
                  />

                  <IconInput
                    label="Field of Study *"
                    icon={BookOpen}
                    value={edu.department}
                    onChange={(v) => {
                      const next = [...education];
                      next[idx].department = v;
                      setEducation(next);
                    }}
                    placeholder="Computer Science & Engineering"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <IconInput
                      label="Institution Name *"
                      icon={Building2}
                      value={edu.institution}
                      onChange={(v) => {
                        const next = [...education];
                        next[idx].institution = v;
                        setEducation(next);
                      }}
                      placeholder="University / College"
                    />
                    <IconInput
                      label="Graduation Year *"
                      icon={Calendar}
                      value={edu.graduationYear}
                      onChange={(v) => {
                        const next = [...education];
                        next[idx].graduationYear = v;
                        setEducation(next);
                      }}
                      placeholder="2026"
                    />
                  </div>

                  <IconInput
                    label="CGPA / Percentage"
                    icon={Trophy}
                    value={edu.cgpa}
                    onChange={(v) => {
                      const next = [...education];
                      next[idx].cgpa = v;
                      setEducation(next);
                    }}
                    placeholder="8.5 / 10"
                  />
                </div>
              ))}

              <button
                onClick={() =>
                  setEducation([
                    ...education,
                    { id: `edu_${Date.now()}`, institution: '', degree: '', department: '', graduationYear: '', cgpa: '' },
                  ])
                }
                className="w-full py-2.5 rounded-full border border-indigo-400/35 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add More Education
              </button>
            </div>
          )}

          {/* STEP 4: EXPERIENCE */}
          {currentStep === 4 && (
            <div className="space-y-4">
              {experience.length === 0 ? (
                <p className="text-xs text-slate-400 bg-white/[0.03] border border-dashed border-white/15 rounded-2xl p-4 text-center">
                  No work experience added yet (ideal for freshers, or click below to add an internship/job).
                </p>
              ) : (
                experience.map((exp, idx) => (
                  <div key={exp.id} className="p-4 rounded-2xl bg-white/[0.03] border border-indigo-400/20 space-y-3">
                    <div className="flex justify-between items-center text-[11px] font-semibold text-cyan-300">
                      <span>Role #{idx + 1}</span>
                      <button
                        onClick={() => setExperience(experience.filter((e) => e.id !== exp.id))}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <IconInput
                      label="Job Title *"
                      icon={Briefcase}
                      value={exp.position}
                      onChange={(v) => {
                        const next = [...experience];
                        next[idx].position = v;
                        setExperience(next);
                      }}
                      placeholder="Enter job title"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <IconInput
                        label="Company Name *"
                        icon={Building2}
                        value={exp.company}
                        onChange={(v) => {
                          const next = [...experience];
                          next[idx].company = v;
                          setExperience(next);
                        }}
                        placeholder="Enter company name"
                      />
                      <IconInput
                        label="Duration"
                        icon={Calendar}
                        value={exp.duration}
                        onChange={(v) => {
                          const next = [...experience];
                          next[idx].duration = v;
                          setExperience(next);
                        }}
                        placeholder="2025 – Present"
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={exp.responsibilities}
                      onChange={(e) => {
                        const next = [...experience];
                        next[idx].responsibilities = e.target.value;
                        setExperience(next);
                      }}
                      placeholder="Responsibilities & achievements (one per line)..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1026] border border-indigo-400/25 text-white text-xs focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                ))
              )}

              <button
                onClick={() =>
                  setExperience([
                    ...experience,
                    { id: `exp_${Date.now()}`, company: '', position: '', duration: '', responsibilities: '', achievements: '' },
                  ])
                }
                className="w-full py-2.5 rounded-full border border-indigo-400/35 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add More Experience
              </button>
            </div>
          )}

          {/* STEP 6: SKILLS */}
          {currentStep === 6 && (
            <div className="space-y-3.5">
              <IconInput
                label="Programming Languages"
                icon={Code2}
                value={skills.programmingLanguages}
                onChange={(v) => setSkills({ ...skills, programmingLanguages: v })}
                placeholder="Python, TypeScript, Java, SQL"
              />
              <IconInput
                label="Frameworks & Libraries"
                icon={Code2}
                value={skills.frameworks}
                onChange={(v) => setSkills({ ...skills, frameworks: v })}
                placeholder="React, FastAPI, TensorFlow, Tailwind"
              />
              <IconInput
                label="Tools & Platforms"
                icon={Code2}
                value={skills.tools}
                onChange={(v) => setSkills({ ...skills, tools: v })}
                placeholder="Docker, AWS, Git, Linux"
              />
              <IconInput
                label="Technical Domains"
                icon={Sparkles}
                value={skills.technical}
                onChange={(v) => setSkills({ ...skills, technical: v })}
                placeholder="Generative AI, Machine Learning, REST APIs"
              />
              <IconInput
                label="Soft Skills"
                icon={User}
                value={skills.soft}
                onChange={(v) => setSkills({ ...skills, soft: v })}
                placeholder="Leadership, Communication, Problem Solving"
              />
            </div>
          )}

          {/* STEP 5: PROJECTS */}
          {currentStep === 5 && (
            <div className="space-y-4">
              {projects.map((proj, idx) => (
                <div key={proj.id} className="p-4 rounded-2xl bg-white/[0.03] border border-indigo-400/20 space-y-3">
                  <div className="flex justify-between items-center text-[11px] font-semibold text-cyan-300">
                    <span>Project #{idx + 1}</span>
                    {projects.length > 1 && (
                      <button
                        onClick={() => setProjects(projects.filter((p) => p.id !== proj.id))}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <IconInput
                    label="Project Title *"
                    icon={FolderGit2}
                    value={proj.title}
                    onChange={(v) => {
                      const next = [...projects];
                      next[idx].title = v;
                      setProjects(next);
                    }}
                    placeholder="Enter project title"
                  />
                  <IconInput
                    label="Technologies Used"
                    icon={Code2}
                    value={proj.technologies}
                    onChange={(v) => {
                      const next = [...projects];
                      next[idx].technologies = v;
                      setProjects(next);
                    }}
                    placeholder="React, Python, Gemini API"
                  />
                  <textarea
                    rows={3}
                    value={proj.description}
                    onChange={(e) => {
                      const next = [...projects];
                      next[idx].description = e.target.value;
                      setProjects(next);
                    }}
                    placeholder="Describe what you built and the measurable impact..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1026] border border-indigo-400/25 text-white text-xs focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              ))}

              <button
                onClick={() =>
                  setProjects([
                    ...projects,
                    { id: `proj_${Date.now()}`, title: '', description: '', technologies: '', url: '', achievements: '' },
                  ])
                }
                className="w-full py-2.5 rounded-full border border-indigo-400/35 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add More Project
              </button>
            </div>
          )}

          {/* STEP 7: ACHIEVEMENTS */}
          {currentStep === 7 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Certifications
                </label>
                <textarea
                  rows={3}
                  value={additional.certifications}
                  onChange={(e) => setAdditional({ ...additional, certifications: e.target.value })}
                  placeholder="AWS Certified Solutions Architect, Google Cloud Data Engineer"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1026] border border-indigo-400/25 text-white text-xs focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Awards &amp; Achievements
                </label>
                <textarea
                  rows={3}
                  value={additional.awards}
                  onChange={(e) => setAdditional({ ...additional, awards: e.target.value })}
                  placeholder="1st Place – Smart India Hackathon"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1026] border border-indigo-400/25 text-white text-xs focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <IconInput
                label="Coding Platform & Problems Solved"
                icon={Code2}
                value={additional.codingPlatforms}
                onChange={(v) => setAdditional({ ...additional, codingPlatforms: v })}
                placeholder="LeetCode: 250+ problems | HackerRank: 5★ | CodeChef: 180+"
              />
              <IconInput
                label="Languages Known"
                icon={Globe}
                value={additional.languages}
                onChange={(v) => setAdditional({ ...additional, languages: v })}
                placeholder="English, Hindi"
              />
            </div>
          )}

          {/* Bottom Step Navigators */}
          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <button
              onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
              disabled={currentStep === 1}
              className="px-5 py-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-medium text-slate-200 flex items-center gap-1.5 disabled:opacity-40 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Previous
            </button>

            {currentStep < 7 ? (
              <button
                onClick={() => setCurrentStep((prev) => Math.min(7, prev + 1))}
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#6366F1] to-[#38BDF8] text-white text-xs font-semibold flex items-center gap-1.5 shadow-[0_0_24px_rgba(99,102,241,0.55)] hover:brightness-110 transition"
              >
                <span>Next Step</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={handleSaveProgress}
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-[0_0_24px_rgba(16,185,129,0.5)] hover:brightness-110 transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Resume</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Live Document Preview Glass Frame */}
        <div className="lg:col-span-7 glass rounded-3xl p-4 sm:p-5 space-y-3 lg:sticky lg:top-6">
          {/* Preview Controls + Live Preview Indicator Pill */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={activeTemplate}
                onChange={(e) => setActiveTemplate(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#0b1026] border border-white/15 text-white text-xs font-medium focus:outline-none focus:border-cyan-400"
              >
                {RESUME_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-purple-300" />
                {['#111827', '#6366F1', '#8B5CF6', '#3B82F6', '#06B6D4', '#10B981', '#EC4899'].map((col) => (
                  <button
                    key={col}
                    onClick={() => setAccentColor(col)}
                    style={{ backgroundColor: col }}
                    className={`w-4 h-4 rounded-full transition-transform ${
                      accentColor === col ? 'scale-125 ring-2 ring-white' : 'hover:scale-110 opacity-85'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/90 border border-emerald-500/35 text-[11px] font-semibold text-white">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Live Preview</span>
              <Eye className="w-3.5 h-3.5 text-slate-300" />
            </div>
          </div>

          {/* Paper Container */}
          <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/10">
            <ResumePaper
              id="resume-live-preview"
              data={buildLiveResumeData()}
              templateId={activeTemplate}
              accentColor={accentColor}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const IconInput: React.FC<{
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}> = ({ label, icon: Icon, value, onChange, placeholder, type = 'text' }) => (
  <div>
    <label className="block text-[11px] font-medium text-slate-300 mb-1.5">{label}</label>
    <div className="relative">
      <Icon className="w-4 h-4 text-indigo-300/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0b1026]/95 border border-indigo-400/25 text-white text-xs placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none transition"
      />
    </div>
  </div>
);
