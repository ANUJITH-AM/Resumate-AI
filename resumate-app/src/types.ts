export interface User {
  id: string;
  email: string;
  fullName: string;
  createdAt: string;
}

export interface PersonalDetails {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  linkedin: string;
  github?: string;
  portfolio: string;
}

export interface CareerDetails {
  targetRole: string;
  careerObjective: string;
  professionalSummary: string;
  experienceLevel: string;
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  department: string;
  graduationYear: string;
  cgpa: string;
}

export interface ExperienceEntry {
  id: string;
  company: string;
  position: string;
  duration: string;
  responsibilities: string;
  achievements: string;
}

export interface SkillsData {
  programmingLanguages: string[];
  frameworks: string[];
  tools: string[];
  technical: string[];
  soft: string[];
}

export interface ProjectEntry {
  id: string;
  title: string;
  description: string;
  technologies: string;
  url: string;
  achievements: string;
}

export interface AdditionalInfo {
  certifications: string[];
  internships: string[];
  awards: string[];
  languages: string[];
  codingPlatforms?: string;
}

export interface ResumeData {
  id: string;
  userId: string;
  title: string;
  templateId: string;
  accentColor: string;
  personal: PersonalDetails;
  career: CareerDetails;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  skills: SkillsData;
  projects: ProjectEntry[];
  additional: AdditionalInfo;
  createdAt: string;
  updatedAt: string;
}

export interface CoverLetterData {
  id: string;
  userId: string;
  companyName: string;
  jobTitle: string;
  jobDescription: string;
  tone: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserActivity {
  id: string;
  userId: string;
  activityType: 'CREATE_RESUME' | 'UPDATE_RESUME' | 'DELETE_RESUME' | 'CREATE_COVER_LETTER' | 'DELETE_COVER_LETTER' | 'LOGIN' | 'DOWNLOAD_PDF';
  description: string;
  createdAt: string;
}
