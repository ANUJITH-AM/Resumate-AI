import { ResumeData } from '../types';
import { apiUrl, getAuthToken } from './db';

async function postAI<T>(endpoint: string, body: unknown): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(apiUrl(endpoint), {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || `AI request failed (${res.status})`);
  }
  return data as T;
}

export async function generateResumeEnhancements(resume: Partial<ResumeData>): Promise<{
  summary: string;
  objective: string;
  improvedExperience: { id: string; bullets: string[] }[];
  improvedProjects: { id: string; bullets: string[] }[];
}> {
  return postAI('/api/ai/resume-enhance', resume);
}

export async function generateCoverLetter(params: {
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  education?: string;
  projects?: string;
  targetCompany: string;
  jobPosition: string;
  jobDescription?: string;
  relevantSkills?: string;
  experience?: string;
  tone: string;
  previousContent?: string;
  regenerationAttempt?: number;
}): Promise<string> {
  const res = await postAI<{ content: string }>('/api/ai/cover-letter', params);
  return res.content;
}

export interface ATSAnalysisResult {
  overallScore: number;
  keywordMatchPct: number;
  technicalSkillsMatch: number;
  experienceMatch: number;
  educationMatch: number;
  formattingQuality: number;
  sectionCompleteness: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  missingSkills: string[];
  recommendations: string[];
  sectionStatus: Record<string, boolean>;
}

export async function extractResumeFileText(file: File): Promise<string> {
  const token = getAuthToken();
  const formData = new FormData();
  formData.append('file', file);
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(apiUrl('/api/ats/extract'), {
    method: 'POST',
    headers,
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || `File extraction failed (${res.status})`);
  }
  return data.text || '';
}

export async function analyzeResumeATS(
  resumeText: string,
  jobDescription: string
): Promise<ATSAnalysisResult> {
  return postAI<ATSAnalysisResult>('/api/ai/ats-analyze', {
    resumeText,
    jobDescription,
  });
}

export async function improveResumeFromATS(
  resumeText: string,
  jobDescription: string,
  missingKeywords: string[]
): Promise<{
  improvedSummary: string;
  bulletImprovements: string[];
  notes: string;
}> {
  return postAI('/api/ai/ats-improve', {
    resumeText,
    jobDescription,
    missingKeywords,
  });
}
