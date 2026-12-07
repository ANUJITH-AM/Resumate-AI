import React, { useState } from 'react';
import {
  Upload,
  Gauge,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  FileText,
  Wand2,
  ArrowRight,
  Info,
} from 'lucide-react';
import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import { ResumeData } from '../types';
import { analyzeResumeATS, improveResumeFromATS, extractResumeFileText, ATSAnalysisResult } from '../services/gemini';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

interface ATSAnalyzerProps {
  resumes: ResumeData[];
  onApplyImprovements: (improvedSummary: string, sourceResume?: ResumeData) => void;
}

export const ATSAnalyzer: React.FC<ATSAnalyzerProps> = ({
  resumes,
  onApplyImprovements,
}) => {
  const [resumeText, setResumeText] = useState('');
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [fileName, setFileName] = useState('');
  const [extractError, setExtractError] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<ATSAnalysisResult | null>(null);

  const [isImproving, setIsImproving] = useState(false);
  const [improvements, setImprovements] = useState<{
    improvedSummary: string;
    bulletImprovements: string[];
    notes: string;
  } | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExtractError('');

    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['pdf', 'docx'].includes(ext || '')) {
      setExtractError('Please upload a valid PDF or DOCX file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setExtractError('File size must be 5 MB or smaller.');
      return;
    }

    setIsExtracting(true);
    setFileName(file.name);
    try {
      let extracted = '';
      try {
        const buffer = await file.arrayBuffer();
        if (ext === 'docx') {
          const res = await mammoth.extractRawText({ arrayBuffer: buffer });
          extracted = res.value.trim();
        } else {
          const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
          let fullText = '';
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            const strings = content.items.map((item: any) => item.str || '');
            fullText += strings.join(' ') + '\n';
          }
          extracted = fullText.trim();
        }
      } catch {
        extracted = '';
      }

      if (!extracted) {
        extracted = await extractResumeFileText(file);
      }
      if (!extracted) {
        setExtractError(`No readable text found in ${file.name}. Please upload a text-based PDF or DOCX.`);
      } else {
        setResumeText(extracted);
      }
    } catch (err: any) {
      setExtractError(`Could not extract text from ${file.name}: ${err?.message || 'Unknown error'}`);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleLoadSavedResume = (id: string) => {
    setSelectedResumeId(id);
    const found = resumes.find((r) => r.id === id);
    if (!found) return;
    const textParts = [
      found.personal?.fullName,
      found.personal?.email,
      found.personal?.phone,
      found.career?.targetRole,
      'Professional Summary: ' + (found.career?.professionalSummary || found.career?.careerObjective || ''),
      'Experience:\n' +
        (found.experience || [])
          .map((ex) => `${ex.position} at ${ex.company} (${ex.duration})\n${ex.responsibilities}\n${ex.achievements}`)
          .join('\n'),
      'Projects:\n' +
        (found.projects || [])
          .map((p) => `${p.title} (${p.technologies}): ${p.description} ${p.achievements}`)
          .join('\n'),
      'Education:\n' +
        (found.education || [])
          .map((ed) => `${ed.degree} in ${ed.department}, ${ed.institution} (${ed.graduationYear}) ${ed.cgpa}`)
          .join('\n'),
      'Skills: ' +
        [
          ...(found.skills?.programmingLanguages || []),
          ...(found.skills?.frameworks || []),
          ...(found.skills?.tools || []),
          ...(found.skills?.technical || []),
        ].join(', '),
    ].filter(Boolean);
    setResumeText(textParts.join('\n\n'));
    setFileName(found.title || 'Saved Resume');
  };

  const handleAnalyze = async () => {
    if (!resumeText.trim()) return;
    setIsAnalyzing(true);
    setImprovements(null);
    try {
      const res = await analyzeResumeATS(resumeText, jobDescription.trim());
      setResult(res);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleImprove = async () => {
    if (!result) return;
    setIsImproving(true);
    try {
      const imp = await improveResumeFromATS(resumeText, jobDescription, result.missingKeywords);
      setImprovements(imp);
    } finally {
      setIsImproving(false);
    }
  };

  const scoreColor =
    !result
      ? '#8B5CF6'
      : result.overallScore >= 80
      ? '#10B981'
      : result.overallScore >= 60
      ? '#F59E0B'
      : '#EF4444';

  const scoreLabel =
    !result
      ? ''
      : result.overallScore >= 80
      ? 'Strong Compatibility'
      : result.overallScore >= 60
      ? 'Moderate Compatibility'
      : 'Needs Improvement';

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = result
    ? circumference - (result.overallScore / 100) * circumference
    : circumference;

  return (
    <div className="space-y-6 fade-up">
      {/* Header */}
      <div className="glass holo rounded-3xl p-6 sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] text-cyan-300">
          <Gauge size={13} /> ATS Resume Analyzer
        </span>
        <h1 className="mt-3 font-heading text-2xl sm:text-3xl font-semibold text-white">
          Analyze &amp; Optimize for <span className="text-gradient">ATS Compatibility</span>
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-slate-400 max-w-2xl">
          Upload a PDF or DOCX resume (or pick a saved one) and compare it against your target job description to get keyword match metrics and ethical AI improvements.
        </p>
      </div>

      {/* Input Grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Left: Upload / Saved Resume */}
        <div className="glass rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="font-heading text-sm font-semibold text-white flex items-center gap-2">
              <FileText size={16} className="text-purple-400" /> 1. Your Resume (PDF / DOCX)
            </h2>
            {resumes.length > 0 && (
              <select
                value={selectedResumeId}
                onChange={(e) => handleLoadSavedResume(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-white/15 text-xs text-slate-200"
              >
                <option value="">Load a saved resume...</option>
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title || r.personal?.fullName || 'Untitled Resume'}
                  </option>
                ))}
              </select>
            )}
          </div>

          <label className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-purple-400/40 bg-white/[0.02] p-5 cursor-pointer hover:border-cyan-400/60 hover:bg-white/[0.04] transition">
            <Upload className="w-7 h-7 text-purple-400 mb-2" />
            <span className="text-xs font-medium text-white">
              {isExtracting ? 'Extracting text...' : fileName ? `Loaded: ${fileName}` : 'Click to upload PDF or DOCX (max 5 MB)'}
            </span>
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          {extractError && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2">
              {extractError}
            </p>
          )}

          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1">
              Extracted / Pasted Resume Text
            </label>
            <textarea
              rows={8}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Upload a PDF/DOCX above or paste your resume text here..."
              className="w-full rounded-xl bg-slate-950/70 border border-white/10 p-3 text-xs text-slate-200 focus:border-purple-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Right: Job Description */}
        <div className="glass rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3 flex-1 flex flex-col">
            <h2 className="font-heading text-sm font-semibold text-white flex items-center gap-2">
              <Sparkles size={16} className="text-cyan-400" /> 2. Target Job Description <span className="text-[11px] font-normal text-slate-400">(Optional)</span>
            </h2>
            <textarea
              rows={12}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste a job description for role-specific keyword matching — or leave empty for a general ATS structure & readiness audit..."
              className="w-full flex-1 rounded-xl bg-slate-950/70 border border-white/10 p-3 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !resumeText.trim()}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[hsl(268_96%_64%)] to-[hsl(186_96%_50%)] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_14px_35px_-12px_hsl(268_96%_60%)] hover:brightness-110 transition disabled:opacity-40"
          >
            {isAnalyzing ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Analyzing Resume Against JD...</span>
              </>
            ) : (
              <>
                <Gauge size={16} />
                <span>Calculate ATS Compatibility Score</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Results Dashboard */}
      {result && (
        <div className="space-y-5 fade-up">
          <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
            {/* Circular Progress Card */}
            <div className="glass holo rounded-2xl p-6 flex flex-col items-center justify-center text-center">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-36 h-36 -rotate-90" viewBox="0 0 132 132">
                  <circle cx="66" cy="66" r={radius} stroke="rgba(255,255,255,0.08)" strokeWidth="10" fill="none" />
                  <circle
                    cx="66"
                    cy="66"
                    r={radius}
                    stroke={scoreColor}
                    strokeWidth="10"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    style={{ transition: 'stroke-dashoffset 0.9s ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-heading text-3xl font-bold text-white">{result.overallScore}</span>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400">/ 100</span>
                </div>
              </div>

              <div className="mt-3 text-sm font-semibold" style={{ color: scoreColor }}>
                ATS SCORE: {result.overallScore}/100
              </div>
              <div className="text-xs text-slate-300 mt-0.5">{scoreLabel}</div>

              <p className="mt-4 text-[10.5px] text-slate-400 leading-relaxed flex items-start gap-1.5 text-left bg-white/[0.03] p-2.5 rounded-xl border border-white/10">
                <Info size={13} className="shrink-0 mt-0.5 text-cyan-400" />
                <span>
                  Estimated compatibility score for guidance only (Green 80–100, Orange 60–79, Red &lt;60). It does not guarantee selection or represent any specific company’s proprietary ATS score.
                </span>
              </p>
            </div>

            {/* 6 Metric Breakdown Bars */}
            <div className="glass rounded-2xl p-6 space-y-4">
              <h3 className="font-heading text-sm font-semibold text-white">Detailed Compatibility Breakdown</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { label: 'Keyword Match', val: result.keywordMatchPct },
                  { label: 'Technical Skills Match', val: result.technicalSkillsMatch },
                  { label: 'Relevant Work Experience', val: result.experienceMatch },
                  { label: 'Education Match', val: result.educationMatch },
                  { label: 'Resume Formatting Quality', val: result.formattingQuality },
                  { label: 'Section Completeness', val: result.sectionCompleteness },
                ].map((m) => {
                  const col = m.val >= 80 ? '#10B981' : m.val >= 60 ? '#F59E0B' : '#EF4444';
                  return (
                    <div key={m.label} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300">{m.label}</span>
                        <span className="font-semibold text-white">{m.val}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${m.val}%`, backgroundColor: col }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Section Checklist */}
              <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2">
                {Object.entries(result.sectionStatus).map(([sec, ok]) => (
                  <span
                    key={sec}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] border ${
                      ok
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                        : 'bg-red-500/15 border-red-500/30 text-red-300'
                    }`}
                  >
                    {ok ? <CheckCircle2 size={11} /> : <AlertTriangle size={11} />}
                    {sec}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Keywords & Recommendations */}
          <div className="grid gap-5 md:grid-cols-2">
            <div className="glass rounded-2xl p-5 space-y-4">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-red-300 mb-2">
                  Missing Important Keywords
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {result.missingKeywords.length ? (
                    result.missingKeywords.map((kw) => (
                      <span key={kw} className="px-2.5 py-1 rounded-full text-[11px] bg-red-500/15 border border-red-500/30 text-red-200">
                        {kw}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-emerald-300">All top keywords matched!</span>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-300 mb-2">
                  Missing Skills
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {result.missingSkills.map((sk) => (
                    <span key={sk} className="px-2.5 py-1 rounded-full text-[11px] bg-amber-500/15 border border-amber-500/30 text-amber-200">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Actionable Improvement Recommendations
              </h4>
              <ul className="space-y-2 text-xs text-slate-300 list-disc pl-4">
                {result.recommendations.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Improve My Resume CTA */}
          <div className="glass holo rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-heading text-base font-semibold text-white">
                  AI ATS Optimization (Zero-Hallucination)
                </h3>
                <p className="text-xs text-slate-400">
                  Suggests stronger phrasing and summary alignment while strictly preserving your real qualifications and experience.
                </p>
              </div>
              <button
                onClick={handleImprove}
                disabled={isImproving}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[hsl(268_96%_64%)] to-[hsl(292_90%_62%)] text-white text-xs font-semibold flex items-center gap-2 shrink-0 hover:brightness-110 transition disabled:opacity-50"
              >
                <Wand2 size={14} />
                {isImproving ? 'Generating Improvements...' : 'Improve My Resume'}
              </button>
            </div>

            {improvements && (
              <div className="pt-4 border-t border-white/10 space-y-4 fade-up">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-purple-300 mb-1.5">
                    Review &amp; Edit Improved Summary
                  </label>
                  <textarea
                    rows={3}
                    value={improvements.improvedSummary}
                    onChange={(e) =>
                      setImprovements({ ...improvements, improvedSummary: e.target.value })
                    }
                    className="w-full rounded-xl bg-slate-950/70 border border-purple-500/30 p-3 text-xs text-slate-100"
                  />
                </div>

                {improvements.bulletImprovements.length > 0 && (
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300 mb-1.5">
                      Suggested Bullet Enhancements
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                      {improvements.bulletImprovements.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="text-[11px] text-slate-400 italic">{improvements.notes}</p>

                <button
                  onClick={() =>
                    onApplyImprovements(
                      improvements.improvedSummary,
                      resumes.find((r) => r.id === selectedResumeId)
                    )
                  }
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-2 transition"
                >
                  Approve &amp; Generate Improved Resume <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
