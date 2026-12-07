import React, { useState } from 'react';
import { Palette, Check, Sparkles, ArrowRight, Eye, X } from 'lucide-react';
import { RESUME_TEMPLATES } from '../data/templates';
import { ResumePaper } from './ResumePaper';
import { ResumeData } from '../types';

interface TemplateGalleryProps {
  onSelectTemplate: (templateId: string, color: string) => void;
}

const SAMPLE_RESUME: ResumeData = {
  id: 'sample',
  userId: 'sample',
  title: 'Sample Resume',
  templateId: 'modern_professional',
  accentColor: '#6366F1',
  personal: {
    fullName: '[Your Full Name]',
    email: '[Your Email Address]',
    phone: '[Your Phone Number]',
    address: '[City, Country]',
    linkedin: 'linkedin.com/in/your-profile',
    portfolio: 'github.com/your-username',
  },
  career: {
    targetRole: '[Target Job Title]',
    careerObjective: '',
    professionalSummary:
      '[Your Professional Summary: Concise overview of your core skills, domain expertise, and measurable achievements tailored to your target role.]',
    experienceLevel: 'Mid-Senior',
  },
  education: [
    {
      id: 'ed1',
      institution: '[Your University / Institution]',
      degree: '[Your Degree]',
      department: '[Field of Study]',
      graduationYear: '[Graduation Year]',
      cgpa: '[CGPA / Percentage]',
    },
  ],
  experience: [
    {
      id: 'ex1',
      company: '[Company Name]',
      position: '[Job Title]',
      duration: '[Start Date – End Date]',
      responsibilities: '[Key responsibility and measurable technical impact achieved in this role.]\n[Cross-functional collaboration or system optimization outcome.]',
      achievements: '[Quantifiable achievement or recognition.]',
    },
  ],
  skills: {
    programmingLanguages: ['[Language 1]', '[Language 2]', '[Language 3]'],
    frameworks: ['[Framework 1]', '[Framework 2]'],
    tools: ['[Tool 1]', '[Tool 2]', '[Tool 3]'],
    technical: ['[Technical Skill 1]', '[Technical Skill 2]', '[Technical Skill 3]'],
    soft: ['Leadership', 'Communication'],
  },
  projects: [
    {
      id: 'pr1',
      title: '[Project Title]',
      description: '[Brief description of the project, problem solved, and measurable outcome.]',
      technologies: '[Tech Stack Used]',
      url: '',
      achievements: '[Key project impact or metric.]',
    },
  ],
  additional: {
    certifications: ['[Certification Name 1]', '[Certification Name 2]'],
    internships: [],
    awards: ['[Award or Recognition]'],
    languages: ['[Spoken Language 1]', '[Spoken Language 2]'],
  },
  createdAt: '',
  updatedAt: '',
};

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({ onSelectTemplate }) => {
  const [selectedColor, setSelectedColor] = useState('#8B5CF6');
  const [previewId, setPreviewId] = useState<string | null>(null);

  const colors = [
    { name: 'Electric Violet', hex: '#8B5CF6' },
    { name: 'Neon Blue', hex: '#3B82F6' },
    { name: 'Cyber Cyan', hex: '#06B6D4' },
    { name: 'Emerald', hex: '#10B981' },
    { name: 'Rose Pink', hex: '#EC4899' },
    { name: 'Obsidian Slate', hex: '#1E293B' },
  ];

  const previewMeta = RESUME_TEMPLATES.find((t) => t.id === previewId);

  return (
    <div className="space-y-8 fade-up">
      {/* Curved Glass Header */}
      <div className="glass holo relative overflow-hidden rounded-3xl p-6 sm:p-8 text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/15 bg-white/5 text-purple-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>11 Distinct Black &amp; White Layouts</span>
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-white tracking-tight">
          Professional Resume <span className="text-gradient">Templates</span>
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed max-w-2xl mx-auto">
          Every template has its own layout, typography, header architecture, and section order in clean Black &amp; White. Switch anytime without losing data.
        </p>

        {/* Accent Color Picker */}
        <div className="flex items-center justify-center gap-3 pt-2">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-purple-400" />
            <span>Preview Theme:</span>
          </span>
          <div className="flex items-center gap-2">
            {colors.map((c) => (
              <button
                key={c.hex}
                onClick={() => setSelectedColor(c.hex)}
                style={{ backgroundColor: c.hex }}
                title={c.name}
                className={`w-6 h-6 rounded-full transition-all flex items-center justify-center ${
                  selectedColor === c.hex
                    ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-[#070616]'
                    : 'hover:scale-110 opacity-80'
                }`}
              >
                {selectedColor === c.hex && <Check className="w-3 h-3 text-white stroke-[3]" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 10 Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {RESUME_TEMPLATES.map((tpl) => (
          <div
            key={tpl.id}
            className="group glass card-3d holo rounded-3xl overflow-hidden flex flex-col justify-between"
          >
            <span className="sheen" />

            {/* Live Scaled Resume Paper Thumbnail */}
            <div className="relative h-[290px] overflow-hidden bg-slate-950/70 border-b border-white/10 p-3">
              <div
                className="origin-top-left pointer-events-none select-none shadow-xl"
                style={{ width: '720px', transform: 'scale(0.43)' }}
              >
                <ResumePaper
                  data={SAMPLE_RESUME}
                  templateId={tpl.id}
                  accentColor={tpl.id === 'minimalist_ats' ? '#111827' : selectedColor}
                />
              </div>

              <button
                onClick={() => setPreviewId(tpl.id)}
                className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-white/20 text-[11px] font-semibold text-white flex items-center gap-1.5 opacity-90 hover:opacity-100 hover:border-cyan-400 transition"
              >
                <Eye className="w-3.5 h-3.5 text-cyan-400" />
                Full Preview
              </button>
            </div>

            {/* Metadata + Use Button */}
            <div className="p-5 flex-1 flex flex-col justify-between gap-4 relative">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <h3 className="font-heading text-base font-semibold text-white">{tpl.name}</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    {tpl.badge}
                  </span>
                </div>
                <p className="text-[11px] text-cyan-300/90 font-medium mb-1.5">
                  {tpl.layoutTag} · {tpl.fontLabel}
                </p>
                <p className="text-xs text-slate-400 leading-relaxed">{tpl.description}</p>
              </div>

              <button
                onClick={() => onSelectTemplate(tpl.id, tpl.id === 'minimalist_ats' ? '#111827' : selectedColor)}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[hsl(268_96%_64%)] to-[hsl(292_90%_62%)] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-[0_12px_30px_-12px_hsl(268_96%_60%)] hover:brightness-110 transition"
              >
                <span>Use {tpl.name}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Full Preview Modal */}
      {previewId && previewMeta && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="relative w-full max-w-4xl h-[90vh] flex flex-col rounded-3xl glass border border-white/15 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div>
                <h3 className="font-heading text-base font-semibold text-white">{previewMeta.name}</h3>
                <p className="text-xs text-slate-400">{previewMeta.layoutTag} · {previewMeta.fontLabel}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onSelectTemplate(previewMeta.id, previewMeta.id === 'minimalist_ats' ? '#111827' : selectedColor);
                    setPreviewId(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[hsl(268_96%_64%)] to-[hsl(292_90%_62%)] text-white text-xs font-semibold"
                >
                  Use This Template
                </button>
                <button
                  onClick={() => setPreviewId(null)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-6 bg-slate-950/80 flex justify-center">
              <div className="w-full max-w-[780px]">
                <ResumePaper
                  data={SAMPLE_RESUME}
                  templateId={previewMeta.id}
                  accentColor={previewMeta.id === 'minimalist_ats' ? '#111827' : selectedColor}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
