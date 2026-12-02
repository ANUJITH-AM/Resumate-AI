import React, { useState } from 'react';
import { X, Download, Printer, ZoomIn, ZoomOut, RotateCcw, Palette, FileText } from 'lucide-react';
import { ResumeData, CoverLetterData } from '../types';
import { RESUME_TEMPLATES } from '../data/templates';
import { ResumePaper } from './ResumePaper';
import { CoverLetterPaper } from './CoverLetterPaper';
import { downloadResumeDocx, downloadCoverLetterDocx } from '../utils/exportDocx';
import { exportElementToPdf } from '../utils/exportPdf';

interface DocumentPreviewModalProps {
  isOpen: boolean;
  type: 'resume' | 'coverLetter';
  resumeData?: ResumeData | null;
  coverLetterData?: CoverLetterData | null;
  onClose: () => void;
  onEdit: () => void;
}

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
  isOpen,
  type,
  resumeData,
  coverLetterData,
  onClose,
  onEdit,
}) => {
  if (!isOpen) return null;

  const [zoom, setZoom] = useState(1);
  const [template, setTemplate] = useState(resumeData?.templateId || 'modern_professional');
  const [accent, setAccent] = useState(resumeData?.accentColor || '#8B5CF6');

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    try {
      const filename =
        type === 'resume'
          ? `${resumeData?.personal.fullName || 'Resume'}_Document.pdf`
          : `${coverLetterData?.companyName || 'Cover_Letter'}.pdf`;
      await exportElementToPdf('preview-modal-document-node', filename, type === 'coverLetter');
    } catch (e) {
      console.error('PDF generation error:', e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-4xl h-[90vh] flex flex-col rounded-3xl bg-[#0D1226]/95 border border-purple-500/30 shadow-2xl overflow-hidden">
        
        {/* Top Action Toolbar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/80">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-400" />
              <span>{type === 'resume' ? resumeData?.title || 'Resume Preview' : `Cover Letter - ${coverLetterData?.companyName}`}</span>
            </span>

            {type === 'resume' && (
              <div className="hidden sm:flex items-center gap-2 ml-4">
                <select
                  value={template}
                  onChange={(e) => setTemplate(e.target.value)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                >
                  {RESUME_TEMPLATES.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>

                <div className="flex items-center gap-1">
                  {['#8B5CF6', '#3B82F6', '#06B6D4', '#10B981', '#F59E0B'].map((col) => (
                    <button
                      key={col}
                      onClick={() => setAccent(col)}
                      style={{ backgroundColor: col }}
                      className={`w-4 h-4 rounded-full ${accent === col ? 'ring-2 ring-white scale-110' : ''}`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Zoom Controls */}
            <div className="flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700">
              <button
                onClick={() => setZoom(prev => Math.max(0.6, prev - 0.1))}
                className="p-1.5 hover:text-white text-slate-400"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] text-slate-300 px-2 font-mono">{Math.round(zoom * 100)}%</span>
              <button
                onClick={() => setZoom(prev => Math.min(1.4, prev + 0.1))}
                className="p-1.5 hover:text-white text-slate-400"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={handlePrint}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1"
              title="Print Document"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={handleDownloadPDF}
              className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-purple-600/30"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PDF</span>
            </button>

            <button
              onClick={() => {
                if (type === 'resume' && resumeData) downloadResumeDocx({ ...resumeData, templateId: template, accentColor: accent });
                if (type === 'coverLetter' && coverLetterData) downloadCoverLetterDocx(coverLetterData);
              }}
              className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-cyan-300 text-xs font-bold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>DOCX</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 ml-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Document Stage */}
        <div className="flex-1 overflow-auto p-8 flex justify-center items-start bg-slate-950/60">
          <div
            style={{ transform: `scale(${zoom})`, transformOrigin: 'top center', transition: 'transform 0.2s ease' }}
            className="w-full max-w-[210mm] transition-transform"
          >
            
            {/* Resume Render (All 10 Distinct Templates) */}
            {type === 'resume' && resumeData && (
              <ResumePaper
                id="preview-modal-document-node"
                data={resumeData}
                templateId={template}
                accentColor={accent}
              />
            )}

            {/* Cover Letter Render */}
            {type === 'coverLetter' && coverLetterData && (
              <CoverLetterPaper
                id="preview-modal-document-node"
                templateId="modern_professional"
                fullName=""
                email=""
                companyName={coverLetterData.companyName}
                jobTitle={coverLetterData.jobTitle}
                content={coverLetterData.content}
              />
            )}

          </div>
        </div>

      </div>
    </div>
  );
};
