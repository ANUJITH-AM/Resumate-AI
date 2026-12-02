import React from 'react';

interface CoverLetterPaperProps {
  id?: string;
  templateId: string;
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  companyName: string;
  jobTitle: string;
  content: string;
}

export const CoverLetterPaper: React.FC<CoverLetterPaperProps> = ({
  id = 'cover-letter-paper',
  templateId,
  fullName,
  email,
  phone,
  location,
  linkedin,
  content,
}) => {
  const contactLine1 = [email && `Email: ${email}`, phone && `Phone: ${phone}`]
    .filter(Boolean)
    .join(' | ');
  const contactLine2 = [location && `Location: ${location}`, linkedin && `LinkedIn: ${linkedin}`]
    .filter(Boolean)
    .join(' | ');

  const body = (
    <div className="whitespace-pre-line text-neutral-800 text-[13px] leading-[1.7] space-y-4">
      {content}
    </div>
  );

  // Header styles vary subtly by business-letter template while staying clean A4 black/dark-grey
  const headerStyles: Record<string, { font: string; headerCls: string; nameCls: string }> = {
    modern_professional: {
      font: 'Inter, Arial, sans-serif',
      headerCls: 'border-b border-neutral-300 pb-4 mb-6',
      nameCls: 'text-xl font-bold tracking-wide text-neutral-900 uppercase',
    },
    corporate_classic: {
      font: 'Georgia, "Times New Roman", serif',
      headerCls: 'border-b-2 border-neutral-800 pb-4 mb-6',
      nameCls: 'text-xl font-bold tracking-wide text-black uppercase',
    },
    minimalist: {
      font: 'Arial, Helvetica, sans-serif',
      headerCls: 'border-b border-neutral-400 pb-3 mb-6',
      nameCls: 'text-lg font-bold tracking-normal text-black uppercase',
    },
    executive: {
      font: 'Georgia, "Times New Roman", serif',
      headerCls: 'text-center border-b-4 border-double border-neutral-800 pb-4 mb-6',
      nameCls: 'text-2xl font-bold tracking-widest text-black uppercase',
    },
    creative: {
      font: 'Sora, Inter, sans-serif',
      headerCls: 'border-l-4 border-neutral-800 pl-4 pb-2 mb-6',
      nameCls: 'text-xl font-bold tracking-tight text-neutral-900 uppercase',
    },
    technical: {
      font: '"Inter", Arial, sans-serif',
      headerCls: 'border-b border-neutral-300 pb-4 mb-6 font-mono',
      nameCls: 'text-xl font-bold tracking-tight text-neutral-900 uppercase',
    },
    academic: {
      font: '"Times New Roman", Georgia, serif',
      headerCls: 'border-b border-neutral-400 pb-4 mb-6',
      nameCls: 'text-xl font-bold text-black uppercase',
    },
    elegant: {
      font: 'Georgia, serif',
      headerCls: 'text-center border-b border-neutral-300 pb-4 mb-6',
      nameCls: 'text-2xl font-semibold tracking-wider text-neutral-900 uppercase',
    },
  };

  const style = headerStyles[templateId] || headerStyles.modern_professional;

  return (
    <div
      id={id}
      className="w-full bg-white text-neutral-900 shadow-2xl p-10 sm:p-14 min-h-[790px]"
      style={{ fontFamily: style.font }}
    >
      {fullName && (
        <header className={style.headerCls}>
          <h2 className={style.nameCls}>{fullName}</h2>
          {contactLine1 && (
            <p className="text-[12px] text-neutral-700 mt-1">{contactLine1}</p>
          )}
          {contactLine2 && (
            <p className="text-[12px] text-neutral-700 mt-0.5">{contactLine2}</p>
          )}
        </header>
      )}
      {body}
    </div>
  );
};
