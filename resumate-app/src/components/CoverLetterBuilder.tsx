import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Sparkles, 
  Save, 
  Download, 
  RotateCw, 
  Wand2, 
  Mail, 
  Building, 
  Briefcase,
  FileCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CoverLetterData, ResumeData, User } from '../types';
import { generateCoverLetter } from '../services/gemini';
import { COVER_LETTER_TEMPLATES } from '../data/templates';
import { CoverLetterPaper } from './CoverLetterPaper';
import { downloadCoverLetterDocx } from '../utils/exportDocx';
import { exportElementToPdf } from '../utils/exportPdf';

interface CoverLetterBuilderProps {
  initialCoverLetter?: CoverLetterData | null;
  currentUser: User | null;
  resumes?: ResumeData[];
  onSave: (letter: Partial<CoverLetterData>) => void;
  onCancel: () => void;
}

export const CoverLetterBuilder: React.FC<CoverLetterBuilderProps> = ({
  initialCoverLetter,
  currentUser,
  resumes = [],
  onSave,
  onCancel,
}) => {
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [educationSummary, setEducationSummary] = useState('');
  const [projectsSummary, setProjectsSummary] = useState('');
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [companyName, setCompanyName] = useState(initialCoverLetter?.companyName || '');
  const [jobTitle, setJobTitle] = useState(initialCoverLetter?.jobTitle || '');
  const [jobDescription, setJobDescription] = useState(initialCoverLetter?.jobDescription || '');
  const [relevantSkills, setRelevantSkills] = useState('');
  const [experienceHighlights, setExperienceHighlights] = useState('');
  const [tone, setTone] = useState(initialCoverLetter?.tone || 'Professional');
  const [templateId, setTemplateId] = useState('modern_professional');
  const [isEditingText, setIsEditingText] = useState(false);
  const [content, setContent] = useState(initialCoverLetter?.content || '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [regenCount, setRegenCount] = useState(0);

  const handleSelectResume = (resumeId: string) => {
    setSelectedResumeId(resumeId);
    const r = resumes.find((item) => item.id === resumeId);
    if (!r) return;
    if (r.personal?.fullName) setFullName(r.personal.fullName);
    if (r.personal?.email) setEmail(r.personal.email);
    if (r.personal?.phone) setPhone(r.personal.phone);
    if (r.personal?.address) setLocation(r.personal.address);
    if (r.personal?.linkedin) setLinkedin(r.personal.linkedin);
    const allSkills = [
      ...(r.skills?.programmingLanguages || []),
      ...(r.skills?.frameworks || []),
      ...(r.skills?.technical || []),
      ...(r.skills?.tools || []),
    ];
    if (allSkills.length) setRelevantSkills(allSkills.join(', '));
    if (r.education?.length) {
      const ed = r.education[0];
      setEducationSummary(`${ed.degree}${ed.department ? ` in ${ed.department}` : ''} at ${ed.institution}`);
    }
    if (r.experience?.length) {
      setExperienceHighlights(
        r.experience.map((e) => `${e.position} at ${e.company} (${e.duration})`).join('; ')
      );
    }
    if (r.projects?.length) {
      setProjectsSummary(r.projects.map((p) => p.title).filter(Boolean).join(', '));
    }
  };

  const handleGenerate = async (isRegenerate = false) => {
    if (!companyName || !jobTitle) {
      alert('Please specify the Company Name and Job Title to generate your tailored cover letter.');
      return;
    }

    const nextAttempt = isRegenerate ? regenCount + 1 : 0;
    setIsGenerating(true);
    try {
      const generated = await generateCoverLetter({
        fullName,
        email,
        phone,
        location,
        linkedin,
        education: educationSummary,
        projects: projectsSummary,
        targetCompany: companyName,
        jobPosition: jobTitle,
        jobDescription,
        relevantSkills,
        experience: experienceHighlights,
        tone,
        previousContent: isRegenerate ? content : undefined,
        regenerationAttempt: nextAttempt,
      });

      setContent(generated);
      if (isRegenerate) setRegenCount(nextAttempt);
      confetti({
        particleCount: 60,
        spread: 50,
        origin: { y: 0.6 }
      });
    } catch (e) {
      console.error('Error generating cover letter:', e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    onSave({
      id: initialCoverLetter?.id,
      companyName,
      jobTitle,
      jobDescription,
      tone,
      content,
    });
  };

  const handleDownloadPDF = async () => {
    try {
      await exportElementToPdf(
        'cover-letter-paper',
        `${companyName || 'Company'}_Cover_Letter.pdf`,
        true
      );
    } catch (e) {
      console.error('PDF generation error:', e);
    }
  };

  return (
    <div className="space-y-6 fade-up">
      
      {/* ── Curved Glass Header ──────────────────────────────────── */}
      <div className="glass holo relative overflow-hidden rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <button
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white font-semibold mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </button>
          <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-white">
            AI Cover Letter <span className="text-gradient">Generator</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Produce targeted, formal A4 letters tailored to your resume and job requirements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => handleGenerate(false)}
            disabled={isGenerating}
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>AI Crafting Letter...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                <span>Generate Cover Letter</span>
              </>
            )}
          </button>

          {content && (
            <>
              <button
                onClick={handleSave}
                className="px-4 py-2.5 rounded-full bg-slate-900 border border-purple-500/30 hover:border-purple-400 text-white font-semibold text-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4 text-purple-400" />
                <span>Save</span>
              </button>

              <button
                onClick={handleDownloadPDF}
                className="px-4 py-2.5 rounded-full bg-slate-900 border border-blue-500/30 hover:border-blue-400 text-white font-semibold text-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4 text-blue-400" />
                <span>PDF</span>
              </button>

              <button
                onClick={() =>
                  downloadCoverLetterDocx(
                    {
                      id: initialCoverLetter?.id || '',
                      userId: currentUser?.id || '',
                      companyName,
                      jobTitle,
                      jobDescription,
                      tone,
                      content,
                      createdAt: '',
                      updatedAt: '',
                    },
                    fullName
                  )
                }
                className="px-4 py-2.5 rounded-full bg-slate-900 border border-cyan-500/30 hover:border-cyan-400 text-white font-semibold text-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4 text-cyan-400" />
                <span>DOCX</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── Two Column Layout: Form & Live Letter Preview ──────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Input Form */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-[#0D1226]/85 border border-purple-500/25 backdrop-blur-xl shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <Briefcase className="w-4 h-4 text-purple-400" />
            <span>Target Role & Details</span>
          </h3>

          <div className="space-y-3">
            {resumes.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-cyan-300 mb-1">
                  Import Details from Saved Resume (Auto-Personalize)
                </label>
                <select
                  value={selectedResumeId}
                  onChange={(e) => handleSelectResume(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-cyan-500/30 text-white text-xs"
                >
                  <option value="">Select a saved resume...</option>
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title || r.personal?.fullName || 'Untitled Resume'}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Your Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900/90 border border-purple-500/20 text-white text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900/90 border border-purple-500/20 text-white text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter phone number"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-purple-500/20 text-white text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City, Country"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-purple-500/20 text-white text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">LinkedIn</label>
                <input
                  type="text"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  placeholder="linkedin.com/in/your-profile"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-purple-500/20 text-white text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Target Company *</label>
                <input
                  type="text"
                  placeholder="Enter target company name"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-purple-500/20 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Job Position *</label>
                <input
                  type="text"
                  placeholder="Enter target job title"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-purple-500/20 text-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Cover Letter Template (8 Designs)</label>
              <select
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-purple-500/20 text-white text-sm"
              >
                {COVER_LETTER_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Tone & Voice</label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-purple-500/20 text-white text-sm"
              >
                <option>Professional</option>
                <option>Confident</option>
                <option>Creative</option>
                <option>Concise</option>
                <option>Academic</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Job Description Snippet</label>
              <textarea
                rows={3}
                placeholder="Paste key responsibilities from job posting for targeted alignment..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-purple-500/20 text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Relevant Skills to Highlight</label>
              <input
                type="text"
                placeholder="React, Microservices, Cloud"
                value={relevantSkills}
                onChange={(e) => setRelevantSkills(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-purple-500/20 text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Experience Highlights</label>
              <input
                type="text"
                placeholder="Brief summary of achievements"
                value={experienceHighlights}
                onChange={(e) => setExperienceHighlights(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-purple-500/20 text-white text-xs"
              />
            </div>
          </div>
        </div>

        {/* Right Preview & Editor */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-purple-500/20 flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-purple-400" />
              <span>Live Document Paper Preview ({COVER_LETTER_TEMPLATES.find((t) => t.id === templateId)?.name})</span>
            </span>

            {content && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsEditingText((v) => !v)}
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold"
                >
                  {isEditingText ? '👁️ View Paper' : '✏️ Edit Text'}
                </button>
                <button
                  onClick={() => handleGenerate(true)}
                  disabled={isGenerating}
                  className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 font-semibold"
                >
                  <RotateCw className="w-3.5 h-3.5" /> Regenerate
                </button>
              </div>
            )}
          </div>

          {content ? (
            isEditingText ? (
              <textarea
                rows={20}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full p-6 rounded-xl bg-slate-900/90 border border-purple-500/30 text-slate-100 text-sm leading-relaxed"
              />
            ) : (
              <CoverLetterPaper
                id="cover-letter-paper"
                templateId={templateId}
                fullName={fullName}
                email={email}
                phone={phone}
                location={location}
                linkedin={linkedin}
                companyName={companyName}
                jobTitle={jobTitle}
                content={content}
              />
            )
          ) : (
            <div
              id="cover-letter-paper"
              className="w-full bg-white text-slate-900 rounded-xl shadow-2xl p-8 sm:p-12 min-h-[550px]"
            >
              <div className="h-full py-28 text-center text-slate-400 font-sans space-y-3">
                <Mail className="w-12 h-12 mx-auto text-slate-300 opacity-60" />
                <h4 className="text-base font-bold text-slate-600">Your Cover Letter Will Appear Here</h4>
                <p className="text-xs max-w-sm mx-auto text-slate-500">
                  Fill in the company name and role on the left, then click <b>Generate Cover Letter</b> to watch Gemini craft your tailored application.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
