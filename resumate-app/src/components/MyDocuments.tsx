import React, { useState } from 'react';
import {
  FileText,
  Mail,
  Trash2,
  Eye,
  Download,
  Edit3,
  Plus,
  Calendar,
  Clock,
  Search,
} from 'lucide-react';
import { ResumeData, CoverLetterData } from '../types';
import { downloadResumeDocx, downloadCoverLetterDocx } from '../utils/exportDocx';

interface MyDocumentsProps {
  resumes: ResumeData[];
  coverLetters: CoverLetterData[];
  onEditResume: (resume: ResumeData) => void;
  onPreviewResume: (resume: ResumeData) => void;
  onDeleteResume: (id: string) => void;
  onEditCoverLetter: (letter: CoverLetterData) => void;
  onPreviewCoverLetter: (letter: CoverLetterData) => void;
  onDeleteCoverLetter: (id: string) => void;
  onNavigateCreateResume: () => void;
  onNavigateCreateCoverLetter: () => void;
}

export const MyDocuments: React.FC<MyDocumentsProps> = ({
  resumes,
  coverLetters,
  onEditResume,
  onPreviewResume,
  onDeleteResume,
  onEditCoverLetter,
  onPreviewCoverLetter,
  onDeleteCoverLetter,
  onNavigateCreateResume,
  onNavigateCreateCoverLetter,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'resumes' | 'coverLetters'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const q = searchQuery.trim().toLowerCase();

  const filteredResumes =
    filterType === 'coverLetters'
      ? []
      : resumes.filter((r) =>
          !q ||
          (r.title || '').toLowerCase().includes(q) ||
          (r.career?.targetRole || '').toLowerCase().includes(q) ||
          (r.templateId || '').toLowerCase().includes(q)
        );

  const filteredLetters =
    filterType === 'resumes'
      ? []
      : coverLetters.filter((c) =>
          !q ||
          (c.companyName || '').toLowerCase().includes(q) ||
          (c.jobTitle || '').toLowerCase().includes(q) ||
          (c.tone || '').toLowerCase().includes(q)
        );

  return (
    <div className="space-y-6 fade-up">
      {/* Curved Glass Header */}
      <div className="glass holo relative overflow-hidden rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Saved <span className="text-gradient">Documents</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Search, preview, edit, or export your saved resumes and cover letters in PDF or DOCX.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onNavigateCreateResume}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[hsl(268_96%_64%)] to-[hsl(292_90%_62%)] text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> New Resume
          </button>
          <button
            onClick={onNavigateCreateCoverLetter}
            className="px-3.5 py-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> New Letter
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, role, company, or template..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/[0.04] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/15">
          {[
            { id: 'all', label: `All (${resumes.length + coverLetters.length})` },
            { id: 'resumes', label: `Resumes (${resumes.length})` },
            { id: 'coverLetters', label: `Cover Letters (${coverLetters.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                filterType === tab.id
                  ? 'bg-purple-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {filteredResumes.length === 0 && filteredLetters.length === 0 ? (
        <div className="glass rounded-3xl py-16 text-center text-slate-400 space-y-3">
          <FileText className="w-10 h-10 mx-auto opacity-40 text-purple-400" />
          <p className="text-sm font-semibold text-white">No matching documents found</p>
          <p className="text-xs text-slate-400">
            {q ? 'Try clearing your search filter.' : 'Create your first resume or cover letter to store it here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Resumes */}
          {filteredResumes.map((res) => (
            <div
              key={res.id}
              className="glass card-3d holo rounded-2xl p-5 flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    <FileText className="w-3 h-3" /> Resume
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/10 capitalize">
                    {(res.templateId || 'modern_professional').replace(/[-_]/g, ' ')}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-purple-300 transition-colors truncate">
                    {res.title || 'Untitled Resume'}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">
                    {res.career?.targetRole || 'General Profile'}
                  </p>
                </div>

                <div className="space-y-1 text-[11px] text-slate-400 pt-2 border-t border-white/10">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3 h-3" />
                    <span>Created: {new Date(res.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    <span>Updated: {new Date(res.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 pt-4 mt-4 border-t border-white/10">
                <button
                  onClick={() => onPreviewResume(res)}
                  className="flex-1 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 text-xs font-semibold flex items-center justify-center gap-1"
                  title="Preview & PDF"
                >
                  <Eye className="w-3.5 h-3.5" /> Preview / PDF
                </button>
                <button
                  onClick={() => downloadResumeDocx(res)}
                  className="px-2.5 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 text-xs font-semibold flex items-center gap-1"
                  title="Download DOCX"
                >
                  <Download className="w-3.5 h-3.5" /> DOCX
                </button>
                <button
                  onClick={() => onEditResume(res)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
                  title="Edit"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteResume(res.id)}
                  className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {/* Cover Letters */}
          {filteredLetters.map((cl) => (
            <div
              key={cl.id}
              className="glass card-3d holo rounded-2xl p-5 flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    <Mail className="w-3 h-3" /> Cover Letter
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/10">
                    {cl.tone}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors truncate">
                    {cl.jobTitle || 'Role Application'}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">
                    Company: <span className="text-slate-200 font-semibold">{cl.companyName}</span>
                  </p>
                </div>

                <div className="space-y-1 text-[11px] text-slate-400 pt-2 border-t border-white/10">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3 h-3" />
                    <span>Created: {new Date(cl.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 pt-4 mt-4 border-t border-white/10">
                <button
                  onClick={() => onPreviewCoverLetter(cl)}
                  className="flex-1 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 text-xs font-semibold flex items-center justify-center gap-1"
                  title="Preview & PDF"
                >
                  <Eye className="w-3.5 h-3.5" /> Preview / PDF
                </button>
                <button
                  onClick={() => downloadCoverLetterDocx(cl)}
                  className="px-2.5 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 text-xs font-semibold flex items-center gap-1"
                  title="Download DOCX"
                >
                  <Download className="w-3.5 h-3.5" /> DOCX
                </button>
                <button
                  onClick={() => onEditCoverLetter(cl)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
                  title="Edit"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteCoverLetter(cl.id)}
                  className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
