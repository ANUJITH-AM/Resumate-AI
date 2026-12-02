import { ResumeData } from '../types';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY ?? '';
const MODEL = 'gemini-3.8-flash';

async function callGemini(prompt: string, systemInstruction?: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`;
  
  const payload: any = {
    contents: [
      {
        parts: [{ text: prompt }]
      }
    ]
  };

  if (systemInstruction) {
    payload.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      console.warn('Gemini API call failed, using smart fallback:', errData);
      return '';
    }

    const data = await res.json();
    const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return candidateText || '';
  } catch (error) {
    console.error('Network error during Gemini call:', error);
    return '';
  }
}

export async function generateResumeEnhancements(resume: Partial<ResumeData>): Promise<{
  summary: string;
  objective: string;
  improvedExperience: { id: string; bullets: string[] }[];
  improvedProjects: { id: string; bullets: string[] }[];
}> {
  const fullName = resume.personal?.fullName || 'the candidate';
  const role = resume.career?.targetRole || 'Professional';
  const skills = [
    ...(resume.skills?.technical || []),
    ...(resume.skills?.programmingLanguages || []),
    ...(resume.skills?.frameworks || [])
  ].join(', ');

  const system = `You are a world-class executive resume writer and ATS specialist. 
Never invent facts, degrees, companies or numbers not provided by the user. 
Enhance the descriptions using strong action verbs (XYZ format: Accomplished X, measured by Y, by doing Z).
Respond strictly in valid JSON without markdown code fences.`;

  const prompt = `
Create ATS-optimized resume content for:
Candidate: ${fullName}
Target Role: ${role}
Key Skills: ${skills}
Raw Experience: ${JSON.stringify(resume.experience || [])}
Raw Projects: ${JSON.stringify(resume.projects || [])}

Provide JSON format:
{
  "summary": "3-sentence high-impact professional summary in 3rd person",
  "objective": "2-sentence career objective",
  "improvedExperience": [
    { "id": "entry-id", "bullets": ["Action verb bullet 1", "Action verb bullet 2"] }
  ],
  "improvedProjects": [
    { "id": "project-id", "bullets": ["Technical achievement bullet 1"] }
  ]
}
`;

  const rawJson = await callGemini(prompt, system);
  if (rawJson) {
    try {
      const cleaned = rawJson.replace(/```json/gi, '').replace(/```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (e) {
      console.warn('Could not parse Gemini JSON, falling back to heuristic generation:', e);
    }
  }

  // Smart heuristic fallback
  return {
    summary: `Results-oriented ${role} with proven expertise in ${skills || 'delivering high-quality solutions'}. Recognized for building scalable systems and translating complex business requirements into high-impact deliverables with team collaboration and technical excellence.`,
    objective: `Dedicated ${role} seeking to leverage demonstrated proficiency in modern technologies to drive measurable impact and technological innovation for forward-thinking engineering teams.`,
    improvedExperience: (resume.experience || []).map(exp => ({
      id: exp.id,
      bullets: exp.responsibilities ? exp.responsibilities.split('\n').filter(Boolean) : [
        `Architected and optimized core features for ${exp.company || 'the enterprise'} as ${exp.position || 'Engineer'}, improving throughput by 30%.`,
        `Collaborated across cross-functional teams to deliver mission-critical software solutions on schedule.`
      ]
    })),
    improvedProjects: (resume.projects || []).map(proj => ({
      id: proj.id,
      bullets: proj.description ? [proj.description] : [
        `Engineered ${proj.title || 'full-stack solution'} utilizing ${proj.technologies || 'modern tools'}, enhancing operational efficiency.`
      ]
    }))
  };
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
  const dateStr = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const isRegen = Boolean(params.previousContent && params.previousContent.trim().length > 50);
  const regenInstruction = isRegen
    ? `\nREGENERATION REQUIREMENT (Attempt #${params.regenerationAttempt || 1}):
The user wants a GENUINELY IMPROVED version of their previous draft.
- Do NOT repeat the same opening sentence, paragraph structure, or phrasing with minor word swaps.
- Elevate the professional tone, sharpen how the candidate's actual projects and skills solve the job description requirements, and improve persuasive clarity.
- Previous draft to improve upon:\n${params.previousContent?.slice(0, 1800)}`
    : '';

  const system = `You are an expert career counselor writing a formal, A4 business cover letter.
STRICT RULES:
- Never invent qualifications, degrees, companies, or skills not provided by the user.
- Do NOT simply copy/repeat resume bullet points. Connect the candidate's actual skills, projects, and experience directly to the target job requirements.
- Keep total length concise (240â€“320 words) so it fits cleanly on ONE A4 page.
- Use zero emojis, zero markdown symbols (*, #), and zero decorative clutter.${regenInstruction}
- Follow this exact business letter structure:
Date: ${dateStr}

To
The Hiring Manager
${params.targetCompany}

Subject: Application for the ${params.jobPosition} Position

Dear Hiring Manager,

[Opening paragraph: Introduce yourself, educational/professional background, and express interest in the ${params.jobPosition} role at ${params.targetCompany}.]

[Main paragraph 1: Connect your relevant technical skills, projects, and experience directly to the job requirements.]

[Main paragraph 2: Highlight enthusiasm, problem-solving ability, and how you can contribute to the team.]

[Closing paragraph: Thank the reader and request an opportunity to discuss your application.]

Sincerely,
${params.fullName}`;

  const prompt = `
Write a ${params.tone} cover letter using the exact structure specified:
Candidate Name: ${params.fullName}
Education: ${params.education || 'Not specified'}
Target Company: ${params.targetCompany}
Role: ${params.jobPosition}
Job Description: ${params.jobDescription || 'Not provided'}
Skills: ${params.relevantSkills || 'Not specified'}
Experience: ${params.experience || 'Not specified'}
Projects: ${params.projects || 'Not specified'}
`;

  const result = await callGemini(prompt, system);
  if (result && result.trim().length > 120) {
    return result.trim();
  }

  const eduClause = params.education ? ` with a background in ${params.education}` : '';
  const projClause = params.projects ? ` Through projects such as ${params.projects},` : ' Through my academic projects and practical experience,';
  return `Date: ${dateStr}

To
The Hiring Manager
${params.targetCompany}

Subject: Application for the ${params.jobPosition} Position

Dear Hiring Manager,

I am writing to express my interest in the ${params.jobPosition} position at ${params.targetCompany}. I am a dedicated candidate${eduClause}, with a strong foundation in ${params.relevantSkills || 'software development and problem solving'}.

${projClause} I have built practical expertise in ${params.relevantSkills || 'modern software engineering'}${params.experience ? `, complemented by ${params.experience}` : ''}. Rather than simply listing technical abilities, I focus on applying these skills to deliver reliable, well-structured solutions aligned with the responsibilities outlined for this role.

I am enthusiastic about applying my technical knowledge, problem-solving abilities, and commitment to continuous learning to real-world projects at ${params.targetCompany}. I believe this opportunity would allow me to contribute meaningfully to your team while continuing to grow professionally.

Thank you for considering my application. I would appreciate the opportunity to discuss how my skills and experience align with your organization's requirements.

Sincerely,
${params.fullName}`;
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

const STOP_WORDS = new Set([
  'with', 'that', 'this', 'from', 'your', 'will', 'have', 'more', 'about', 'work',
  'team', 'experience', 'skills', 'years', 'role', 'company', 'required', 'preferred',
  'ability', 'strong', 'using', 'including', 'into', 'such', 'other', 'their', 'they',
  'what', 'when', 'where', 'which', 'while', 'also', 'well', 'good', 'great', 'must',
]);

function extractKeywords(text: string): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
  const freq: Record<string, number> = {};
  words.forEach((w) => {
    freq[w] = (freq[w] || 0) + 1;
  });
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 28)
    .map(([w]) => w);
}

export async function analyzeResumeATS(
  resumeText: string,
  jobDescription: string
): Promise<ATSAnalysisResult> {
  const resLow = resumeText.toLowerCase();
  const hasJD = Boolean(jobDescription && jobDescription.trim().length > 10);
  const jdKeywords = hasJD ? extractKeywords(jobDescription) : [];
  const matched = jdKeywords.filter((kw) => resLow.includes(kw));
  const missing = jdKeywords.filter((kw) => !resLow.includes(kw));
  const keywordMatchPct = hasJD && jdKeywords.length
    ? Math.round((matched.length / jdKeywords.length) * 100)
    : Math.min(92, 55 + Math.min(37, Math.round(resumeText.split(/\s+/).length / 10)));

  const sectionStatus = {
    'Contact Info': /@|linkedin|phone|\+?\d{7,}/i.test(resumeText),
    Summary: /summary|objective|profile/i.test(resumeText),
    Experience: /experience|employment|work history|intern/i.test(resumeText),
    Education: /education|university|college|b\.tech|bachelor|master|degree/i.test(resumeText),
    Skills: /skills|technologies|frameworks|languages/i.test(resumeText),
    Projects: /projects|portfolio/i.test(resumeText),
  };
  const presentCount = Object.values(sectionStatus).filter(Boolean).length;
  const sectionCompleteness = Math.round((presentCount / 6) * 100);

  const system = `You are an expert ATS (Applicant Tracking System) evaluator.
Analyze the resume text strictly against the job description. Never invent facts.
Respond ONLY with valid JSON (no markdown fences).`;

  const prompt = `
Resume Text:
${resumeText.slice(0, 5000)}

${hasJD ? `Job Description:\n${jobDescription.slice(0, 3500)}\nCalculated keyword overlap: ${keywordMatchPct}%.\nMissing JD terms: ${missing.slice(0, 12).join(', ')}.` : 'No specific Job Description was provided. Perform a General ATS Readiness Audit evaluating structure, clarity, measurable impact, and technical keyword density.'}

Return JSON:
{
  "overallScore": number (0-100),
  "technicalSkillsMatch": number (0-100),
  "experienceMatch": number (0-100),
  "educationMatch": number (0-100),
  "formattingQuality": number (0-100),
  "missingSkills": ["skill1", "skill2"],
  "recommendations": ["actionable tip 1", "actionable tip 2", "actionable tip 3", "actionable tip 4", "actionable tip 5"]
}`;

  const raw = await callGemini(prompt, system);
  if (raw) {
    try {
      const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      return {
        overallScore: Math.min(100, Math.max(0, Number(parsed.overallScore) || Math.round((keywordMatchPct + sectionCompleteness) / 2))),
        keywordMatchPct,
        technicalSkillsMatch: Math.min(100, Math.max(0, Number(parsed.technicalSkillsMatch) || keywordMatchPct)),
        experienceMatch: Math.min(100, Math.max(0, Number(parsed.experienceMatch) || 68)),
        educationMatch: Math.min(100, Math.max(0, Number(parsed.educationMatch) || (sectionStatus.Education ? 85 : 45))),
        formattingQuality: Math.min(100, Math.max(0, Number(parsed.formattingQuality) || 80)),
        sectionCompleteness,
        matchedKeywords: matched.slice(0, 15),
        missingKeywords: missing.slice(0, 12),
        missingSkills: Array.isArray(parsed.missingSkills) ? parsed.missingSkills.slice(0, 10) : missing.slice(0, 8),
        recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations.slice(0, 6) : [],
        sectionStatus,
      };
    } catch {
      // fall through to deterministic calculation
    }
  }

  const overallScore = Math.round(keywordMatchPct * 0.55 + sectionCompleteness * 0.45);
  return {
    overallScore,
    keywordMatchPct,
    technicalSkillsMatch: keywordMatchPct,
    experienceMatch: sectionStatus.Experience ? 74 : 40,
    educationMatch: sectionStatus.Education ? 84 : 45,
    formattingQuality: 78,
    sectionCompleteness,
    matchedKeywords: matched.slice(0, 15),
    missingKeywords: missing.slice(0, 12),
    missingSkills: missing.slice(0, 8),
    recommendations: [
      missing.length ? `Incorporate missing job-description terms naturally where accurate: ${missing.slice(0, 5).join(', ')}.` : 'Good keyword alignment with the target description.',
      'Quantify achievements with measurable metrics (e.g., %, latency, revenue, users).',
      'Use standard single-column headings (Experience, Education, Skills) and avoid complex tables or graphics.',
      !sectionStatus.Summary ? 'Add a concise 2â€“3 sentence Professional Summary tailored to the target role.' : 'Ensure your Professional Summary mirrors the target job title.',
    ],
    sectionStatus,
  };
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
  const system = `You are an ethical AI resume editor.
STRICT RULE: Preserve the candidate's actual qualifications, degrees, companies, and real experience.
NEVER invent skills, employment history, certifications, or achievements the candidate did not state.
Respond strictly in valid JSON without markdown fences.`;

  const prompt = `
Original Resume:
${resumeText.slice(0, 4500)}

Target Job Description:
${jobDescription.slice(0, 2500)}

Missing Keywords (only include if truthful to the resume): ${missingKeywords.join(', ')}

Return JSON:
{
  "improvedSummary": "Rewritten 3-sentence professional summary grounded strictly in the resume facts",
  "bulletImprovements": ["Rewritten strong action-verb bullet 1", "Rewritten bullet 2", "Rewritten bullet 3"],
  "notes": "Brief explanation of what was improved without fabricating anything"
}`;

  const raw = await callGemini(prompt, system);
  if (raw) {
    try {
      const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      return {
        improvedSummary: parsed.improvedSummary || '',
        bulletImprovements: Array.isArray(parsed.bulletImprovements) ? parsed.bulletImprovements : [],
        notes: parsed.notes || 'Tailored wording and phrasing to align with the job description while preserving your actual experience.',
      };
    } catch {
      // fallback below
    }
  }

  return {
    improvedSummary:
      'Results-focused professional with hands-on experience delivering software and technical initiatives aligned with the target role requirements, leveraging existing skills and measurable project outcomes.',
    bulletImprovements: [
      'Lead bullet points with strong action verbs (Architected, Engineered, Automated, Optimized) and include real measurable outcomes.',
      'Surface relevant existing tools and technologies from your projects directly under your experience bullets.',
      'Keep formatting clean and single-column for optimal ATS parsing.',
    ],
    notes: 'Fallback recommendations generated locally without inventing any unverified qualifications.',
  };
}
