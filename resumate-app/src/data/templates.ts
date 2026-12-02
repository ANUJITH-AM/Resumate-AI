export interface ResumeTemplateMeta {
  id: string;
  name: string;
  badge: string;
  category: string;
  description: string;
  defaultAccent: string;
  fontLabel: string;
  layoutTag: string;
}

export const RESUME_TEMPLATES: ResumeTemplateMeta[] = [
  {
    id: 'professional_single_column',
    name: 'Professional Single Column',
    badge: 'Recommended',
    category: 'ATS & Universal',
    description: 'Centered masthead, icon contact row, and crisp black-and-white single-column sections.',
    defaultAccent: '#111827',
    fontLabel: 'Inter / Clean B&W',
    layoutTag: 'Single Column · B&W',
  },
  {
    id: 'modern_professional',
    name: 'Modern Professional',
    badge: 'Popular',
    category: 'Corporate & Tech',
    description: 'Clean monochrome corporate design with split header, balanced spacing, and crisp rules.',
    defaultAccent: '#111827',
    fontLabel: 'Inter / Sans',
    layoutTag: 'Split Header · B&W',
  },
  {
    id: 'executive_elite',
    name: 'Executive Elite',
    badge: 'Leadership',
    category: 'Executive & Management',
    description: 'Centered serif masthead, double-rule dividers, and executive summary prominence.',
    defaultAccent: '#1E293B',
    fontLabel: 'Georgia / Serif',
    layoutTag: 'Centered Serif · Double Rule',
  },
  {
    id: 'minimalist_ats',
    name: 'Minimalist ATS',
    badge: '100% ATS Clean',
    category: 'ATS Optimized',
    description: 'Pure single-column black-and-white layout with zero graphics for maximum ATS parsing.',
    defaultAccent: '#111827',
    fontLabel: 'Arial / Clean',
    layoutTag: 'Single Column · B&W',
  },
  {
    id: 'creative_portfolio',
    name: 'Creative Portfolio',
    badge: 'Designers',
    category: 'Product & Creative',
    description: 'Asymmetric dark banner header, monogram badge, and project-first showcase grid.',
    defaultAccent: '#EC4899',
    fontLabel: 'Sora / Modern',
    layoutTag: 'Dark Banner · Project Grid',
  },
  {
    id: 'technical_developer',
    name: 'Technical Developer',
    badge: 'Dev Favorite',
    category: 'SWE & AI/ML',
    description: 'Monospace accents, terminal-style skill matrix, and engineering projects spotlight.',
    defaultAccent: '#0EA5E9',
    fontLabel: 'Monospace + Sans',
    layoutTag: 'Tech Matrix · Projects First',
  },
  {
    id: 'academic_scholar',
    name: 'Academic Scholar',
    badge: 'Research & Grad',
    category: 'Students & Academia',
    description: 'Education-first formal CV layout highlighting coursework, research, and certifications.',
    defaultAccent: '#4338CA',
    fontLabel: 'Times / Academic',
    layoutTag: 'Education First · Formal CV',
  },
  {
    id: 'corporate_classic',
    name: 'Corporate Classic',
    badge: 'Traditional',
    category: 'Finance & Enterprise',
    description: 'Formal left-aligned header with full-width shaded section bars and structured bullets.',
    defaultAccent: '#1D4ED8',
    fontLabel: 'Calibri / Classic',
    layoutTag: 'Shaded Bars · Traditional',
  },
  {
    id: 'modern_sidebar',
    name: 'Modern Sidebar',
    badge: 'Two-Column',
    category: 'Modern & Versatile',
    description: 'True 32%/68% two-column layout with a dedicated dark sidebar for skills and contact.',
    defaultAccent: '#7C3AED',
    fontLabel: 'Inter / Editorial',
    layoutTag: '32% Dark Sidebar · 2-Col',
  },
  {
    id: 'elegant_gradient',
    name: 'Elegant Gradient',
    badge: 'Refined',
    category: 'Consulting & Strategy',
    description: 'Subtle soft gradient header strip, rounded section callouts, and refined typography.',
    defaultAccent: '#8B5CF6',
    fontLabel: 'Sora + Georgia',
    layoutTag: 'Soft Gradient · Callouts',
  },
  {
    id: 'bold_impact',
    name: 'Bold Impact',
    badge: 'High Contrast',
    category: 'Sales & Product',
    description: 'Oversized uppercase name banner with thick vertical accent bars on section headers.',
    defaultAccent: '#059669',
    fontLabel: 'Sora Bold / Impact',
    layoutTag: 'Bold Banner · Left Bars',
  },
];

export interface CoverLetterTemplateMeta {
  id: string;
  name: string;
  description: string;
  fontFamily: string;
}

export const COVER_LETTER_TEMPLATES: CoverLetterTemplateMeta[] = [
  { id: 'modern_professional', name: 'Modern Professional', description: 'Clean colored top accent bar with modern sans-serif layout.', fontFamily: 'Inter, sans-serif' },
  { id: 'corporate_classic', name: 'Corporate Classic', description: 'Traditional business letterhead with right-aligned date and formal borders.', fontFamily: 'Georgia, serif' },
  { id: 'minimalist', name: 'Minimalist', description: 'Pure black-and-white ATS-friendly business letter.', fontFamily: 'Arial, sans-serif' },
  { id: 'executive', name: 'Executive', description: 'Centered executive masthead with double-rule divider.', fontFamily: 'Georgia, serif' },
  { id: 'creative', name: 'Creative', description: 'Distinctive left vertical accent stripe with modern header pill.', fontFamily: 'Sora, sans-serif' },
  { id: 'technical', name: 'Technical', description: 'Monospace metadata header tailored for engineering roles.', fontFamily: 'ui-monospace, monospace' },
  { id: 'academic', name: 'Academic', description: 'Formal academic correspondence layout with classic serif typography.', fontFamily: '"Times New Roman", serif' },
  { id: 'elegant', name: 'Elegant', description: 'Subtle soft gradient header with refined spacing and signature.', fontFamily: 'Sora, sans-serif' },
];
