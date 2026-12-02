import React from 'react';
import { Mail, Phone, MapPin, Globe } from 'lucide-react';
import { ResumeData } from '../types';

function extractUsername(val: string): string {
  const trimmed = val.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (trimmed.includes('linkedin.com') || trimmed.includes('github.com')) {
    const parts = trimmed.split('/').filter(Boolean);
    return parts[parts.length - 1] || trimmed;
  }
  return trimmed.replace(/^https?:\/\/(www\.)?/, '');
}

const LinkedInIcon = () => (
  <svg className="w-3 h-3 inline-block shrink-0" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

const GitHubIcon = () => (
  <svg className="w-3 h-3 inline-block shrink-0" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
  </svg>
);

interface ResumePaperProps {
  data: ResumeData;
  templateId?: string;
  accentColor?: string;
  id?: string;
  compact?: boolean;
}

export const ResumePaper: React.FC<ResumePaperProps> = ({
  data,
  templateId,
  accentColor,
  id,
  compact = false,
}) => {
  const tpl = templateId || data.templateId || 'professional_single_column';
  const accent = accentColor || data.accentColor || '#111827';
  const { personal, career, education, experience, projects, skills, additional } = data;

  const allSkills = [
    ...(skills?.programmingLanguages || []),
    ...(skills?.frameworks || []),
    ...(skills?.tools || []),
    ...(skills?.technical || []),
  ];

  const contacts = [
    personal?.email,
    personal?.phone,
    personal?.address,
    personal?.linkedin ? extractUsername(personal.linkedin) : '',
    personal?.github ? extractUsername(personal.github) : '',
    personal?.portfolio ? extractUsername(personal.portfolio) : '',
  ].filter(Boolean);

  const ContactBar = ({ className = '' }: { className?: string }) => (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${className}`}>
      {personal?.email && (
        <span className="inline-flex items-center gap-1"><Mail className="w-3 h-3 shrink-0" />{personal.email}</span>
      )}
      {personal?.phone && (
        <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3 shrink-0" />{personal.phone}</span>
      )}
      {personal?.address && (
        <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3 shrink-0" />{personal.address}</span>
      )}
      {personal?.linkedin && (
        <span className="inline-flex items-center gap-1"><LinkedInIcon />{extractUsername(personal.linkedin)}</span>
      )}
      {personal?.github && (
        <span className="inline-flex items-center gap-1"><GitHubIcon />{extractUsername(personal.github)}</span>
      )}
      {personal?.portfolio && (
        <span className="inline-flex items-center gap-1">
          <Globe className="w-3 h-3 shrink-0" />
          {extractUsername(personal.portfolio)}
        </span>
      )}
    </div>
  );

  const summaryText = career?.professionalSummary || career?.careerObjective || '';

  const renderLines = (text: string) =>
    text
      .split('\n')
      .map((l) => l.trim().replace(/^[•\-*]\s*/, ''))
      .filter(Boolean);

  const baseScale = compact ? 'text-[10px] leading-[1.45] p-5' : 'text-[11.5px] leading-[1.55] p-8 sm:p-10';

  // ── 0. PROFESSIONAL SINGLE COLUMN (Attached Resume Format) ────────
  if (tpl === 'professional_single_column') {
    const technicalList = [
      ...(skills?.technical || []),
      ...(skills?.frameworks || []),
    ];
    const toolsList = skills?.tools || [];
    const progLanguagesList = skills?.programmingLanguages || [];
    const spokenLanguagesList = additional?.languages || [];

    const SecTitle = ({ label }: { label: string }) => (
      <h2
        className="text-[11.5px] font-extrabold uppercase tracking-wider border-b pb-0.5 mb-2"
        style={{ color: accent, borderColor: accent }}
      >
        {label}
      </h2>
    );

    return (
      <div
        id={id}
        className={`bg-white text-black shadow-2xl min-h-[760px] ${baseScale}`}
        style={{ fontFamily: 'Inter, Arial, sans-serif' }}
      >
        <header className="text-center pb-3 mb-4">
          <h1 className="text-2xl font-extrabold uppercase tracking-wide mb-1.5" style={{ color: accent }}>
            {personal?.fullName || 'YOUR NAME'}
          </h1>
          <ContactBar className="justify-center text-[10.5px] text-neutral-800" />
        </header>

        {summaryText && (
          <section className="mb-3.5">
            <SecTitle label="Summary" />
            <p className="text-neutral-900 leading-relaxed">{summaryText}</p>
          </section>
        )}

        {education?.length > 0 && (
          <section className="mb-3.5">
            <SecTitle label="Education" />
            {education.map((ed, i) => (
              <div key={i} className="mb-2 flex justify-between items-start gap-4">
                <div>
                  <div className="font-bold uppercase text-black">
                    {ed.degree}{ed.department ? ` (${ed.department})` : ''}
                  </div>
                  <div className="italic text-neutral-800">{ed.institution}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10.5px] text-neutral-800 font-medium">{ed.graduationYear}</div>
                  {ed.cgpa && (
                    <div className="text-[10px] text-neutral-700">CGPA: {ed.cgpa}</div>
                  )}
                </div>
              </div>
            ))}
          </section>
        )}

        {experience?.length > 0 && (
          <section className="mb-3.5">
            <SecTitle label="Work Experience" />
            {experience.map((exp, i) => (
              <div key={i} className="mb-2.5">
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-black">{exp.position}</span>
                  <span className="text-[10.5px] text-neutral-800">{exp.duration}</span>
                </div>
                <div className="italic text-neutral-800 mb-1">{exp.company}</div>
                <ul className="list-disc pl-5 space-y-0.5 text-neutral-900">
                  {renderLines(exp.responsibilities + '\n' + exp.achievements).map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {projects?.length > 0 && (
          <section className="mb-3.5">
            <SecTitle label="Projects" />
            {projects.map((p, i) => (
              <div key={i} className="mb-2.5">
                <div className="font-bold uppercase text-black">{p.title}</div>
                {p.description && (
                  <ul className="list-disc pl-5 mt-0.5 space-y-0.5 text-neutral-900">
                    {renderLines(p.description).map((b, j) => (
                      <li key={j}>{b}</li>
                    ))}
                  </ul>
                )}
                {p.technologies && (
                  <p className="pl-5 mt-0.5 text-neutral-900">
                    <span className="font-bold">Tech:</span> {p.technologies}
                  </p>
                )}
              </div>
            ))}
          </section>
        )}

        {(technicalList.length > 0 || toolsList.length > 0 || progLanguagesList.length > 0 || spokenLanguagesList.length > 0) && (
          <section className="mb-3.5 space-y-1">
            <SecTitle label="Skills" />
            {technicalList.length > 0 && (
              <p className="text-neutral-900">
                <span className="font-bold">Technical Skills:</span> {technicalList.join(', ')}
              </p>
            )}
            {toolsList.length > 0 && (
              <p className="text-neutral-900">
                <span className="font-bold">Tools:</span> {toolsList.join(', ')}
              </p>
            )}
            {progLanguagesList.length > 0 && (
              <p className="text-neutral-900">
                <span className="font-bold">Programming Languages:</span> {progLanguagesList.join(', ')}
              </p>
            )}
            {spokenLanguagesList.length > 0 && (
              <p className="text-neutral-900">
                <span className="font-bold">Languages Known:</span> {spokenLanguagesList.join(', ')}
              </p>
            )}
          </section>
        )}

        {(additional?.awards?.length > 0 || additional?.certifications?.length > 0 || additional?.codingPlatforms) && (
          <section className="space-y-1">
            <SecTitle label="Achievements" />
            {additional?.awards?.length > 0 && (
              <p className="text-neutral-900"><span className="font-bold">Awards:</span> {additional.awards.join(', ')}</p>
            )}
            {additional?.certifications?.length > 0 && (
              <p className="text-neutral-900"><span className="font-bold">Certifications:</span> {additional.certifications.join(', ')}</p>
            )}
            {additional?.codingPlatforms && (
              <p className="text-neutral-900"><span className="font-bold">Coding Achievements:</span> {additional.codingPlatforms}</p>
            )}
          </section>
        )}
      </div>
    );
  }

  // ── 8. MODERN SIDEBAR (True 2-Column 32% / 68% Split) ─────────────
  if (tpl === 'modern_sidebar') {
    return (
      <div
        id={id}
        className="bg-white text-slate-900 shadow-2xl overflow-hidden grid grid-cols-[32%_68%] min-h-[760px]"
        style={{ fontFamily: 'Inter, sans-serif' }}
      >
        <aside className="bg-slate-900 text-slate-100 p-6 flex flex-col gap-5">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white leading-tight">
              {personal?.fullName || 'Your Name'}
            </h1>
            {career?.targetRole && (
              <p className="text-[11px] font-medium mt-1" style={{ color: accent }}>
                {career.targetRole}
              </p>
            )}
          </div>

          <div className="space-y-1.5 text-[10px] text-slate-300 border-t border-slate-700/70 pt-4">
            <p className="text-[9px] uppercase tracking-widest text-slate-400 font-bold mb-1">Contact</p>
            {contacts.map((c, i) => (
              <div key={i} className="break-words">{c}</div>
            ))}
          </div>

          {allSkills.length > 0 && (
            <div className="border-t border-slate-700/70 pt-4">
              <p className="text-[9px] uppercase tracking-widest text-slate-400 font-bold mb-2">Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {allSkills.map((s, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded text-[9.5px] bg-slate-800 text-slate-200 border border-slate-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {additional?.certifications?.length > 0 && (
            <div className="border-t border-slate-700/70 pt-4">
              <p className="text-[9px] uppercase tracking-widest text-slate-400 font-bold mb-1.5">Certifications</p>
              <ul className="space-y-1 text-[10px] text-slate-300">
                {additional.certifications.map((c, i) => (
                  <li key={i}>• {c}</li>
                ))}
              </ul>
            </div>
          )}

          {additional?.languages?.length > 0 && (
            <div className="border-t border-slate-700/70 pt-4">
              <p className="text-[9px] uppercase tracking-widest text-slate-400 font-bold mb-1">Languages</p>
              <p className="text-[10px] text-slate-300">{additional.languages.join(' · ')}</p>
            </div>
          )}
        </aside>

        <main className="p-7 space-y-5 text-[11px] leading-relaxed">
          {summaryText && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: accent }}>
                Profile
              </h2>
              <p className="text-slate-700">{summaryText}</p>
            </section>
          )}

          {experience?.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-widest mb-2 border-b pb-1" style={{ color: accent }}>
                Experience
              </h2>
              <div className="space-y-3">
                {experience.map((exp, i) => (
                  <div key={i}>
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>{exp.position}</span>
                      <span className="text-[10px] font-normal text-slate-500">{exp.duration}</span>
                    </div>
                    <div className="text-[10.5px] font-semibold text-slate-600 mb-1">{exp.company}</div>
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                      {renderLines(exp.responsibilities + '\n' + exp.achievements).map((b, j) => (
                        <li key={j}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {projects?.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-widest mb-2 border-b pb-1" style={{ color: accent }}>
                Projects
              </h2>
              <div className="space-y-2.5">
                {projects.map((p, i) => (
                  <div key={i}>
                    <div className="font-bold text-slate-900">
                      {p.title} {p.technologies && <span className="font-normal text-slate-500">· {p.technologies}</span>}
                    </div>
                    <p className="text-slate-700">{p.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {education?.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-widest mb-2 border-b pb-1" style={{ color: accent }}>
                Education
              </h2>
              {education.map((ed, i) => (
                <div key={i} className="flex justify-between mb-1.5">
                  <div>
                    <div className="font-bold text-slate-900">{ed.degree} {ed.department && `in ${ed.department}`}</div>
                    <div className="text-slate-600">{ed.institution}</div>
                  </div>
                  <div className="text-right text-[10px] text-slate-500">
                    <div>{ed.graduationYear}</div>
                    {ed.cgpa && <div>GPA: {ed.cgpa}</div>}
                  </div>
                </div>
              ))}
            </section>
          )}
        </main>
      </div>
    );
  }

  // ── 3. MINIMALIST ATS (Pure B&W, Single Column, Zero Graphics) ────
  if (tpl === 'minimalist_ats') {
    return (
      <div
        id={id}
        className={`bg-white text-black shadow-2xl min-h-[760px] ${baseScale}`}
        style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
      >
        <header className="border-b-2 border-black pb-3 mb-4">
          <h1 className="text-2xl font-bold uppercase tracking-wide text-black">
            {personal?.fullName || 'Your Name'}
          </h1>
          <p className="text-[10.5px] text-neutral-800 mt-1">
            {contacts.join(' | ')}
          </p>
        </header>

        {summaryText && (
          <section className="mb-4">
            <h2 className="text-xs font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-1.5">
              Professional Summary
            </h2>
            <p className="text-neutral-900">{summaryText}</p>
          </section>
        )}

        {allSkills.length > 0 && (
          <section className="mb-4">
            <h2 className="text-xs font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-1.5">
              Skills
            </h2>
            <p className="text-neutral-900">{allSkills.join(', ')}</p>
          </section>
        )}

        {experience?.length > 0 && (
          <section className="mb-4">
            <h2 className="text-xs font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-2">
              Work Experience
            </h2>
            {experience.map((exp, i) => (
              <div key={i} className="mb-3">
                <div className="flex justify-between font-bold">
                  <span>{exp.position} — {exp.company}</span>
                  <span>{exp.duration}</span>
                </div>
                <ul className="list-disc pl-5 mt-1 space-y-0.5">
                  {renderLines(exp.responsibilities + '\n' + exp.achievements).map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {projects?.length > 0 && (
          <section className="mb-4">
            <h2 className="text-xs font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-2">
              Projects
            </h2>
            {projects.map((p, i) => (
              <div key={i} className="mb-2">
                <div className="font-bold">
                  {p.title} {p.technologies && `(${p.technologies})`}
                </div>
                <p>{p.description}</p>
                {p.achievements && <p className="mt-0.5">Impact: {p.achievements}</p>}
              </div>
            ))}
          </section>
        )}

        {education?.length > 0 && (
          <section className="mb-4">
            <h2 className="text-xs font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-1.5">
              Education
            </h2>
            {education.map((ed, i) => (
              <div key={i} className="flex justify-between mb-1">
                <span>
                  <b>{ed.degree}</b> {ed.department && `in ${ed.department}`}, {ed.institution}
                </span>
                <span>{ed.graduationYear} {ed.cgpa && `| ${ed.cgpa}`}</span>
              </div>
            ))}
          </section>
        )}

        {additional?.certifications?.length > 0 && (
          <section>
            <h2 className="text-xs font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-1.5">
              Certifications
            </h2>
            <p>{additional.certifications.join(' | ')}</p>
          </section>
        )}
      </div>
    );
  }

  // ── 2. EXECUTIVE ELITE (Centered Serif Masthead, Double Rule) ─────
  if (tpl === 'executive_elite') {
    return (
      <div
        id={id}
        className={`bg-white text-slate-900 shadow-2xl min-h-[760px] ${baseScale}`}
        style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
      >
        <header className="text-center pb-4 mb-5 border-b-4 border-double" style={{ borderColor: accent }}>
          <h1 className="text-2xl font-bold tracking-widest uppercase" style={{ color: accent }}>
            {personal?.fullName || 'Your Name'}
          </h1>
          {career?.targetRole && (
            <p className="text-xs italic text-slate-600 mt-1">{career.targetRole}</p>
          )}
          <p className="text-[10px] text-slate-500 mt-2 tracking-wide">
            {contacts.join('  •  ')}
          </p>
        </header>

        {summaryText && (
          <section className="mb-5 px-4 py-3 bg-slate-50 border-l-2 border-r-2 text-center" style={{ borderColor: accent }}>
            <p className="italic text-slate-700">{summaryText}</p>
          </section>
        )}

        {experience?.length > 0 && (
          <section className="mb-5">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-center border-b pb-1 mb-3" style={{ color: accent }}>
              Executive Experience
            </h2>
            {experience.map((exp, i) => (
              <div key={i} className="mb-3.5">
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-slate-900 text-[12.5px]">{exp.company}</span>
                  <span className="italic text-[10.5px] text-slate-500">{exp.duration}</span>
                </div>
                <div className="italic text-slate-700 mb-1">{exp.position}</div>
                <ul className="list-disc pl-5 space-y-0.5 text-slate-700">
                  {renderLines(exp.responsibilities + '\n' + exp.achievements).map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        <div className="grid grid-cols-2 gap-6 pt-2 border-t border-slate-200">
          {education?.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-[0.15em] mb-2" style={{ color: accent }}>
                Education
              </h2>
              {education.map((ed, i) => (
                <div key={i} className="mb-2">
                  <div className="font-bold">{ed.degree} {ed.department && `— ${ed.department}`}</div>
                  <div className="text-slate-600">{ed.institution} ({ed.graduationYear})</div>
                </div>
              ))}
            </section>
          )}
          {allSkills.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-[0.15em] mb-2" style={{ color: accent }}>
                Core Competencies
              </h2>
              <p className="text-slate-700 leading-relaxed">{allSkills.join(' · ')}</p>
            </section>
          )}
        </div>
      </div>
    );
  }

  // ── 4. CREATIVE PORTFOLIO (Asymmetric Dark Banner + Project Grid) ─
  if (tpl === 'creative_portfolio') {
    return (
      <div id={id} className="bg-white text-slate-900 shadow-2xl min-h-[760px] overflow-hidden" style={{ fontFamily: 'Sora, Inter, sans-serif' }}>
        <header className="bg-slate-950 text-white p-7 flex items-center justify-between gap-4 border-b-4" style={{ borderColor: accent }}>
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest mb-2 text-white" style={{ backgroundColor: accent }}>
              {career?.targetRole || 'Creative Portfolio'}
            </span>
            <h1 className="text-2xl font-bold tracking-tight">{personal?.fullName || 'Your Name'}</h1>
            <p className="text-[10px] text-slate-300 mt-1.5">{contacts.join(' · ')}</p>
          </div>
        </header>

        <div className="p-7 space-y-5 text-[11px]">
          {summaryText && (
            <p className="text-slate-700 text-[12px] leading-relaxed border-l-4 pl-3" style={{ borderColor: accent }}>
              {summaryText}
            </p>
          )}

          {projects?.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-widest mb-2.5" style={{ color: accent }}>
                Featured Projects
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {projects.map((p, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-bold text-slate-900">{p.title}</div>
                    <div className="text-[9.5px] font-semibold mt-0.5 mb-1" style={{ color: accent }}>{p.technologies}</div>
                    <p className="text-slate-600 text-[10.5px]">{p.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {experience?.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: accent }}>
                Experience
              </h2>
              {experience.map((exp, i) => (
                <div key={i} className="mb-3">
                  <div className="flex justify-between font-bold">
                    <span>{exp.position} @ {exp.company}</span>
                    <span className="text-slate-500 text-[10px]">{exp.duration}</span>
                  </div>
                  <ul className="list-disc pl-4 mt-1 text-slate-700 space-y-0.5">
                    {renderLines(exp.responsibilities).map((b, j) => <li key={j}>{b}</li>)}
                  </ul>
                </div>
              ))}
            </section>
          )}

          <div className="grid grid-cols-2 gap-5 pt-2 border-t border-slate-200">
            {allSkills.length > 0 && (
              <section>
                <h2 className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: accent }}>Toolkit</h2>
                <div className="flex flex-wrap gap-1">
                  {allSkills.map((s, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-full text-[9.5px] font-semibold text-white" style={{ backgroundColor: accent }}>
                      {s}
                    </span>
                  ))}
                </div>
              </section>
            )}
            {education?.length > 0 && (
              <section>
                <h2 className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: accent }}>Education</h2>
                {education.map((ed, i) => (
                  <div key={i} className="mb-1">
                    <div className="font-bold">{ed.degree}</div>
                    <div className="text-slate-600">{ed.institution} · {ed.graduationYear}</div>
                  </div>
                ))}
              </section>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── 5. TECHNICAL DEVELOPER (Monospace Accents + Skill Matrix) ─────
  if (tpl === 'technical_developer') {
    return (
      <div id={id} className={`bg-white text-slate-900 shadow-2xl min-h-[760px] ${baseScale}`} style={{ fontFamily: 'Inter, sans-serif' }}>
        <header className="pb-3 mb-4 border-b-2" style={{ borderColor: accent }}>
          <div className="flex justify-between items-start gap-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight font-mono" style={{ color: accent }}>
                &lt;{personal?.fullName || 'Developer'} /&gt;
              </h1>
              {career?.targetRole && <p className="text-xs font-mono text-slate-600 mt-0.5">{career.targetRole}</p>}
            </div>
            <div className="text-right font-mono text-[9.5px] text-slate-600 space-y-0.5">
              {contacts.map((c, i) => <div key={i}>{c}</div>)}
            </div>
          </div>
        </header>

        {/* Terminal Skill Matrix */}
        <section className="mb-4 p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-[10px]">
          <div className="text-[9px] uppercase tracking-widest mb-1.5 text-neutral-300">// Tech Stack Matrix</div>
          {skills?.programmingLanguages?.length > 0 && <div><span className="text-white font-bold">languages:</span> [{skills.programmingLanguages.join(', ')}]</div>}
          {skills?.frameworks?.length > 0 && <div><span className="text-neutral-300 font-bold">frameworks:</span> [{skills.frameworks.join(', ')}]</div>}
          {skills?.tools?.length > 0 && <div><span className="text-neutral-300 font-bold">tools:</span> [{skills.tools.join(', ')}]</div>}
          {skills?.technical?.length > 0 && <div><span className="text-neutral-300 font-bold">domains:</span> [{skills.technical.join(', ')}]</div>}
        </section>

        {projects?.length > 0 && (
          <section className="mb-4">
            <h2 className="text-xs font-bold font-mono uppercase tracking-wider mb-2" style={{ color: accent }}>
              01. Engineering Projects
            </h2>
            {projects.map((p, i) => (
              <div key={i} className="mb-2.5 pl-3 border-l-2" style={{ borderColor: accent }}>
                <div className="font-bold text-slate-900">
                  {p.title} {p.technologies && <span className="font-mono text-[10px] text-slate-500">[{p.technologies}]</span>}
                </div>
                <p className="text-slate-700">{p.description}</p>
                {p.achievements && <p className="text-[10.5px] text-slate-600">→ {p.achievements}</p>}
              </div>
            ))}
          </section>
        )}

        {experience?.length > 0 && (
          <section className="mb-4">
            <h2 className="text-xs font-bold font-mono uppercase tracking-wider mb-2" style={{ color: accent }}>
              02. Experience
            </h2>
            {experience.map((exp, i) => (
              <div key={i} className="mb-3">
                <div className="flex justify-between font-bold">
                  <span>{exp.position} @ {exp.company}</span>
                  <span className="font-mono text-[10px] text-slate-500">{exp.duration}</span>
                </div>
                <ul className="list-disc pl-5 mt-1 text-slate-700 space-y-0.5">
                  {renderLines(exp.responsibilities + '\n' + exp.achievements).map((b, j) => <li key={j}>{b}</li>)}
                </ul>
              </div>
            ))}
          </section>
        )}

        {education?.length > 0 && (
          <section>
            <h2 className="text-xs font-bold font-mono uppercase tracking-wider mb-1.5" style={{ color: accent }}>
              03. Education
            </h2>
            {education.map((ed, i) => (
              <div key={i} className="flex justify-between">
                <span><b>{ed.degree}</b> {ed.department && `(${ed.department})`} — {ed.institution}</span>
                <span className="font-mono text-[10px] text-slate-500">{ed.graduationYear} {ed.cgpa && `· ${ed.cgpa}`}</span>
              </div>
            ))}
          </section>
        )}
      </div>
    );
  }

  // ── 6. ACADEMIC SCHOLAR (Education First, Formal Academic CV) ──────
  if (tpl === 'academic_scholar') {
    return (
      <div id={id} className={`bg-white text-slate-900 shadow-2xl min-h-[760px] ${baseScale}`} style={{ fontFamily: '"Times New Roman", Georgia, serif' }}>
        <header className="text-center pb-3 mb-4 border-b border-slate-400">
          <h1 className="text-2xl font-bold text-slate-950">{personal?.fullName || 'Your Name'}</h1>
          <p className="text-[10.5px] text-slate-700 mt-1">{contacts.join('  |  ')}</p>
        </header>

        {education?.length > 0 && (
          <section className="mb-4">
            <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-0.5 mb-2" style={{ color: accent }}>
              Education &amp; Academic Credentials
            </h2>
            {education.map((ed, i) => (
              <div key={i} className="flex justify-between mb-1.5">
                <div>
                  <div className="font-bold">{ed.institution}</div>
                  <div>{ed.degree} {ed.department && `in ${ed.department}`}</div>
                </div>
                <div className="text-right">
                  <div>{ed.graduationYear}</div>
                  {ed.cgpa && <div className="italic">GPA / Score: {ed.cgpa}</div>}
                </div>
              </div>
            ))}
          </section>
        )}

        {summaryText && (
          <section className="mb-4">
            <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-0.5 mb-1.5" style={{ color: accent }}>
              Research &amp; Career Objective
            </h2>
            <p>{summaryText}</p>
          </section>
        )}

        {projects?.length > 0 && (
          <section className="mb-4">
            <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-0.5 mb-2" style={{ color: accent }}>
              Academic Projects &amp; Research
            </h2>
            {projects.map((p, i) => (
              <div key={i} className="mb-2">
                <div className="font-bold">{p.title} {p.technologies && <span className="italic font-normal">({p.technologies})</span>}</div>
                <p>{p.description}</p>
              </div>
            ))}
          </section>
        )}

        {experience?.length > 0 && (
          <section className="mb-4">
            <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-0.5 mb-2" style={{ color: accent }}>
              Internships &amp; Experience
            </h2>
            {experience.map((exp, i) => (
              <div key={i} className="mb-2.5">
                <div className="flex justify-between font-bold">
                  <span>{exp.position}, {exp.company}</span>
                  <span className="font-normal italic">{exp.duration}</span>
                </div>
                <ul className="list-disc pl-5 mt-1 space-y-0.5">
                  {renderLines(exp.responsibilities).map((b, j) => <li key={j}>{b}</li>)}
                </ul>
              </div>
            ))}
          </section>
        )}

        {(allSkills.length > 0 || additional?.certifications?.length > 0) && (
          <section>
            <h2 className="text-xs font-bold uppercase tracking-wider border-b border-slate-300 pb-0.5 mb-1.5" style={{ color: accent }}>
              Technical Skills &amp; Certifications
            </h2>
            {allSkills.length > 0 && <p className="mb-1"><b>Skills:</b> {allSkills.join(', ')}</p>}
            {additional?.certifications?.length > 0 && <p><b>Certifications:</b> {additional.certifications.join('; ')}</p>}
          </section>
        )}
      </div>
    );
  }

  // ── 7. CORPORATE CLASSIC (Left Header + Shaded Full-Width Bars) ───
  if (tpl === 'corporate_classic') {
    return (
      <div id={id} className={`bg-white text-slate-900 shadow-2xl min-h-[760px] ${baseScale}`} style={{ fontFamily: 'Calibri, Inter, sans-serif' }}>
        <header className="flex justify-between items-end pb-4 mb-4 border-b-2" style={{ borderColor: accent }}>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{personal?.fullName || 'Your Name'}</h1>
            {career?.targetRole && <p className="text-xs font-semibold" style={{ color: accent }}>{career.targetRole}</p>}
          </div>
          <div className="text-right text-[10px] text-slate-600 space-y-0.5">
            {contacts.map((c, i) => <div key={i}>{c}</div>)}
          </div>
        </header>

        {[
          summaryText && { title: 'Executive Summary', body: <p className="text-slate-700">{summaryText}</p> },
          experience?.length > 0 && {
            title: 'Professional Experience',
            body: experience.map((exp, i) => (
              <div key={i} className="mb-3">
                <div className="flex justify-between font-bold text-slate-900">
                  <span>{exp.position} | {exp.company}</span>
                  <span className="text-slate-500 text-[10.5px]">{exp.duration}</span>
                </div>
                <ul className="list-disc pl-5 mt-1 text-slate-700 space-y-0.5">
                  {renderLines(exp.responsibilities + '\n' + exp.achievements).map((b, j) => <li key={j}>{b}</li>)}
                </ul>
              </div>
            )),
          },
          projects?.length > 0 && {
            title: 'Key Initiatives & Projects',
            body: projects.map((p, i) => (
              <div key={i} className="mb-2">
                <div className="font-bold">{p.title}</div>
                <p className="text-slate-700">{p.description}</p>
              </div>
            )),
          },
          education?.length > 0 && {
            title: 'Education',
            body: education.map((ed, i) => (
              <div key={i} className="flex justify-between mb-1">
                <span><b>{ed.degree}</b> {ed.department && `in ${ed.department}`} — {ed.institution}</span>
                <span className="text-slate-500">{ed.graduationYear}</span>
              </div>
            )),
          },
          allSkills.length > 0 && { title: 'Skills & Competencies', body: <p className="text-slate-700">{allSkills.join(' • ')}</p> },
        ]
          .filter(Boolean)
          .map((sec: any, idx) => (
            <section key={idx} className="mb-4">
              <h2 className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 mb-2 bg-slate-100 border-l-4" style={{ borderColor: accent, color: accent }}>
                {sec.title}
              </h2>
              {sec.body}
            </section>
          ))}
      </div>
    );
  }

  // ── 9. ELEGANT GRADIENT (Soft Gradient Header + Rounded Callouts) ─
  if (tpl === 'elegant_gradient') {
    return (
      <div id={id} className="bg-white text-slate-900 shadow-2xl min-h-[760px] overflow-hidden" style={{ fontFamily: 'Sora, Inter, sans-serif' }}>
        <header
          className="p-7 text-slate-900 border-b bg-neutral-100 border-neutral-300"
        >
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: accent }}>{personal?.fullName || 'Your Name'}</h1>
          {career?.targetRole && <p className="text-xs font-medium text-slate-700 mt-0.5">{career.targetRole}</p>}
          <p className="text-[10px] text-slate-600 mt-2">{contacts.join('  ·  ')}</p>
        </header>

        <div className="p-7 space-y-4 text-[11px]">
          {summaryText && (
            <div className="p-3.5 rounded-xl border" style={{ backgroundColor: `${accent}08`, borderColor: `${accent}30` }}>
              <p className="text-slate-700 leading-relaxed">{summaryText}</p>
            </div>
          )}

          {experience?.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: accent }}>Experience</h2>
              {experience.map((exp, i) => (
                <div key={i} className="mb-3">
                  <div className="flex justify-between font-bold">
                    <span>{exp.position} · {exp.company}</span>
                    <span className="text-[10px] text-slate-500">{exp.duration}</span>
                  </div>
                  <ul className="list-disc pl-4 mt-1 text-slate-700 space-y-0.5">
                    {renderLines(exp.responsibilities + '\n' + exp.achievements).map((b, j) => <li key={j}>{b}</li>)}
                  </ul>
                </div>
              ))}
            </section>
          )}

          {projects?.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: accent }}>Projects</h2>
              {projects.map((p, i) => (
                <div key={i} className="mb-2">
                  <div className="font-bold">{p.title}</div>
                  <p className="text-slate-700">{p.description}</p>
                </div>
              ))}
            </section>
          )}

          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-200">
            {education?.length > 0 && (
              <section>
                <h2 className="text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: accent }}>Education</h2>
                {education.map((ed, i) => (
                  <div key={i} className="mb-1">
                    <div className="font-bold">{ed.degree}</div>
                    <div className="text-slate-600">{ed.institution} ({ed.graduationYear})</div>
                  </div>
                ))}
              </section>
            )}
            {allSkills.length > 0 && (
              <section>
                <h2 className="text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: accent }}>Skills</h2>
                <div className="flex flex-wrap gap-1">
                  {allSkills.map((s, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-md text-[9.5px]" style={{ backgroundColor: `${accent}16`, color: accent }}>
                      {s}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── 10. BOLD IMPACT (Oversized Name Banner + Thick Left Bars) ─────
  if (tpl === 'bold_impact') {
    return (
      <div id={id} className="bg-white text-slate-900 shadow-2xl min-h-[760px] overflow-hidden" style={{ fontFamily: 'Sora, Inter, sans-serif' }}>
        <header className="p-7 text-white" style={{ backgroundColor: accent }}>
          <h1 className="text-3xl font-black uppercase tracking-tight leading-none">
            {personal?.fullName || 'YOUR NAME'}
          </h1>
          {career?.targetRole && <p className="text-xs font-semibold uppercase tracking-widest mt-1.5 opacity-90">{career.targetRole}</p>}
          <p className="text-[10px] mt-2.5 opacity-90">{contacts.join('  |  ')}</p>
        </header>

        <div className="p-7 space-y-4 text-[11px]">
          {summaryText && (
            <section>
              <h2 className="text-xs font-extrabold uppercase tracking-wider pl-2.5 border-l-4 mb-1.5" style={{ borderColor: accent }}>
                Summary
              </h2>
              <p className="text-slate-700">{summaryText}</p>
            </section>
          )}

          {experience?.length > 0 && (
            <section>
              <h2 className="text-xs font-extrabold uppercase tracking-wider pl-2.5 border-l-4 mb-2" style={{ borderColor: accent }}>
                Experience
              </h2>
              {experience.map((exp, i) => (
                <div key={i} className="mb-3">
                  <div className="flex justify-between font-bold text-slate-950">
                    <span>{exp.position} — {exp.company}</span>
                    <span className="text-[10px] text-slate-500">{exp.duration}</span>
                  </div>
                  <ul className="list-disc pl-5 mt-1 text-slate-700 space-y-0.5">
                    {renderLines(exp.responsibilities + '\n' + exp.achievements).map((b, j) => <li key={j}>{b}</li>)}
                  </ul>
                </div>
              ))}
            </section>
          )}

          {projects?.length > 0 && (
            <section>
              <h2 className="text-xs font-extrabold uppercase tracking-wider pl-2.5 border-l-4 mb-2" style={{ borderColor: accent }}>
                Projects
              </h2>
              {projects.map((p, i) => (
                <div key={i} className="mb-2">
                  <div className="font-bold">{p.title}</div>
                  <p className="text-slate-700">{p.description}</p>
                </div>
              ))}
            </section>
          )}

          <div className="grid grid-cols-2 gap-5">
            {education?.length > 0 && (
              <section>
                <h2 className="text-xs font-extrabold uppercase tracking-wider pl-2.5 border-l-4 mb-1.5" style={{ borderColor: accent }}>
                  Education
                </h2>
                {education.map((ed, i) => (
                  <div key={i}>
                    <div className="font-bold">{ed.degree}</div>
                    <div className="text-slate-600">{ed.institution} · {ed.graduationYear}</div>
                  </div>
                ))}
              </section>
            )}
            {allSkills.length > 0 && (
              <section>
                <h2 className="text-xs font-extrabold uppercase tracking-wider pl-2.5 border-l-4 mb-1.5" style={{ borderColor: accent }}>
                  Key Skills
                </h2>
                <p className="text-slate-700 font-medium">{allSkills.join(' · ')}</p>
              </section>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── 1. MODERN PROFESSIONAL (Default — Split Header + Accent Line) ─
  return (
    <div id={id} className={`bg-white text-slate-900 shadow-2xl min-h-[760px] border-t-8 ${baseScale}`} style={{ borderTopColor: accent, fontFamily: 'Inter, sans-serif' }}>
      <header className="flex flex-col sm:flex-row justify-between items-start gap-3 pb-4 mb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {personal?.fullName || 'Your Name'}
          </h1>
          {career?.targetRole && (
            <p className="text-xs font-semibold mt-0.5" style={{ color: accent }}>
              {career.targetRole}
            </p>
          )}
        </div>
        <div className="sm:text-right text-[10px] text-slate-600">
          <ContactBar className="sm:justify-end" />
        </div>
      </header>

      {summaryText && (
        <section className="mb-4">
          <h2 className="text-[11px] font-bold uppercase tracking-widest mb-1" style={{ color: accent }}>
            Professional Summary
          </h2>
          <p className="text-slate-700">{summaryText}</p>
        </section>
      )}

      {experience?.length > 0 && (
        <section className="mb-4">
          <h2 className="text-[11px] font-bold uppercase tracking-widest mb-2 border-b border-slate-200 pb-0.5" style={{ color: accent }}>
            Work Experience
          </h2>
          {experience.map((exp, i) => (
            <div key={i} className="mb-3">
              <div className="flex justify-between font-bold text-slate-900">
                <span>{exp.position} · <span className="font-semibold text-slate-600">{exp.company}</span></span>
                <span className="text-[10px] text-slate-500">{exp.duration}</span>
              </div>
              <ul className="list-disc pl-5 mt-1 text-slate-700 space-y-0.5">
                {renderLines(exp.responsibilities + '\n' + exp.achievements).map((b, j) => <li key={j}>{b}</li>)}
              </ul>
            </div>
          ))}
        </section>
      )}

      {projects?.length > 0 && (
        <section className="mb-4">
          <h2 className="text-[11px] font-bold uppercase tracking-widest mb-2 border-b border-slate-200 pb-0.5" style={{ color: accent }}>
            Projects
          </h2>
          {projects.map((p, i) => (
            <div key={i} className="mb-2">
              <div className="font-bold text-slate-900">
                {p.title} {p.technologies && <span className="font-normal text-slate-500">({p.technologies})</span>}
              </div>
              <p className="text-slate-700">{p.description}</p>
            </div>
          ))}
        </section>
      )}

      <div className="grid grid-cols-2 gap-5 pt-2 border-t border-slate-200">
        {education?.length > 0 && (
          <section>
            <h2 className="text-[11px] font-bold uppercase tracking-widest mb-1.5" style={{ color: accent }}>
              Education
            </h2>
            {education.map((ed, i) => (
              <div key={i} className="mb-1.5 flex justify-between items-start gap-3">
                <div>
                  <div className="font-bold">{ed.degree} {ed.department && `in ${ed.department}`}</div>
                  <div className="text-slate-600">{ed.institution}</div>
                </div>
                <div className="text-right shrink-0 text-[10px]">
                  <div className="text-slate-600">{ed.graduationYear}</div>
                  {ed.cgpa && <div className="text-slate-500">CGPA: {ed.cgpa}</div>}
                </div>
              </div>
            ))}
          </section>
        )}
        {(allSkills.length > 0 || additional?.languages?.length > 0) && (
          <section className="space-y-1">
            <h2 className="text-[11px] font-bold uppercase tracking-widest mb-1.5" style={{ color: accent }}>
              Skills
            </h2>
            {(skills?.technical?.length > 0 || skills?.frameworks?.length > 0) && (
              <p className="text-slate-700"><span className="font-bold text-slate-900">Technical Skills:</span> {[...(skills?.technical || []), ...(skills?.frameworks || [])].join(', ')}</p>
            )}
            {skills?.tools?.length > 0 && (
              <p className="text-slate-700"><span className="font-bold text-slate-900">Tools:</span> {skills.tools.join(', ')}</p>
            )}
            {skills?.programmingLanguages?.length > 0 && (
              <p className="text-slate-700"><span className="font-bold text-slate-900">Programming Languages:</span> {skills.programmingLanguages.join(', ')}</p>
            )}
            {additional?.languages?.length > 0 && (
              <p className="text-slate-700"><span className="font-bold text-slate-900">Languages Known:</span> {additional.languages.join(', ')}</p>
            )}
          </section>
        )}
      </div>

      {(additional?.awards?.length > 0 || additional?.certifications?.length > 0 || additional?.codingPlatforms) && (
        <section className="mt-4 pt-3 border-t border-slate-200 space-y-1">
          <h2 className="text-[11px] font-bold uppercase tracking-widest mb-1.5" style={{ color: accent }}>
            Achievements
          </h2>
          {additional?.awards?.length > 0 && (
            <p className="text-slate-700"><span className="font-bold text-slate-900">Awards:</span> {additional.awards.join(', ')}</p>
          )}
          {additional?.certifications?.length > 0 && (
            <p className="text-slate-700"><span className="font-bold text-slate-900">Certifications:</span> {additional.certifications.join(', ')}</p>
          )}
          {additional?.codingPlatforms && (
            <p className="text-slate-700"><span className="font-bold text-slate-900">Coding Achievements:</span> {additional.codingPlatforms}</p>
          )}
        </section>
      )}
    </div>
  );
};
