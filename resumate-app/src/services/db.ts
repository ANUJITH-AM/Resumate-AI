import type { User, ResumeData, CoverLetterData, UserActivity } from '../types';

const STORAGE_INIT_KEY = 'resumate_db_initialized';
const STORAGE_USERS_KEY = 'resumate_users';
const STORAGE_CURRENT_USER_KEY = 'resumate_current_user';
const STORAGE_RESUMES_KEY = 'resumate_resumes';
const STORAGE_COVER_LETTERS_KEY = 'resumate_cover_letters';
const STORAGE_ACTIVITIES_KEY = 'resumate_activities';

interface StoredUser extends User {
  passwordHash: string;
  salt: string;
}

// Cryptographic SHA-256 salted password hashing via Web Crypto API
async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback if subtle is unavailable in non-secure context
  let h = 2166136261;
  const raw = `${salt}:${password}`;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function generateSalt(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint8Array(16);
    crypto.getRandomValues(arr);
    return Array.from(arr)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

function toPublicUser(u: StoredUser): User {
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    createdAt: u.createdAt,
  };
}

function getStored<T>(key: string, defaultVal: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultVal;
  } catch {
    return defaultVal;
  }
}

function setStored<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    console.error('LocalStorage write error:', e);
  }
}

// Initialize database storage keys cleanly (never auto-logs in after logout)
export function initDB(): void {
  if (localStorage.getItem(STORAGE_INIT_KEY)) {
    return;
  }
  if (!localStorage.getItem(STORAGE_USERS_KEY)) {
    setStored(STORAGE_USERS_KEY, []);
  }
  if (!localStorage.getItem(STORAGE_RESUMES_KEY)) {
    setStored(STORAGE_RESUMES_KEY, []);
  }
  if (!localStorage.getItem(STORAGE_COVER_LETTERS_KEY)) {
    setStored(STORAGE_COVER_LETTERS_KEY, []);
  }
  if (!localStorage.getItem(STORAGE_ACTIVITIES_KEY)) {
    setStored(STORAGE_ACTIVITIES_KEY, []);
  }
  localStorage.setItem(STORAGE_INIT_KEY, '1');
}

// ── Authentication API ────────────────────────────────────────

export function getCurrentUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_CURRENT_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.id ? parsed : null;
  } catch {
    return null;
  }
}

export async function registerUser(
  fullName: string,
  email: string,
  password: string
): Promise<User> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = fullName.trim();
  if (!cleanName) throw new Error('Please enter your full name.');
  if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Please enter a valid email address.');
  if (!password || password.length < 6) throw new Error('Password must be at least 6 characters.');

  const users = getStored<StoredUser[]>(STORAGE_USERS_KEY, []);
  const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (existing) {
    throw new Error('An account with this email address already exists. Please log in.');
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);

  const newStoredUser: StoredUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    email: cleanEmail,
    fullName: cleanName,
    createdAt: new Date().toISOString(),
    salt,
    passwordHash,
  };

  users.push(newStoredUser);
  setStored(STORAGE_USERS_KEY, users);

  const publicUser = toPublicUser(newStoredUser);
  setStored(STORAGE_CURRENT_USER_KEY, publicUser);
  logActivity(publicUser.id, 'LOGIN', `Account registered for ${cleanName}`);
  return publicUser;
}

export async function loginUser(email: string, password: string): Promise<User> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Please enter a valid email address.');
  if (!password) throw new Error('Please enter your password.');

  const users = getStored<StoredUser[]>(STORAGE_USERS_KEY, []);
  const user = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!user) {
    throw new Error('No account found with this email address. Please register first.');
  }

  const computedHash = await hashPassword(password, user.salt);
  if (computedHash !== user.passwordHash) {
    throw new Error('Incorrect password. Please try again.');
  }

  const publicUser = toPublicUser(user);
  setStored(STORAGE_CURRENT_USER_KEY, publicUser);
  logActivity(publicUser.id, 'LOGIN', `Signed in as ${publicUser.fullName}`);
  return publicUser;
}

export function logoutUser(): void {
  localStorage.removeItem(STORAGE_CURRENT_USER_KEY);
}

export function updateUserProfile(userId: string, fullName: string): User | null {
  const users = getStored<StoredUser[]>(STORAGE_USERS_KEY, []);
  const idx = users.findIndex((u) => u.id === userId);
  if (idx !== -1) {
    users[idx].fullName = fullName.trim();
    setStored(STORAGE_USERS_KEY, users);
  }
  const cur = getCurrentUser();
  if (cur && cur.id === userId) {
    const updated = { ...cur, fullName: fullName.trim() };
    setStored(STORAGE_CURRENT_USER_KEY, updated);
    return updated;
  }
  return cur;
}

// ── Resumes API (Strictly Scoped to userId) ───────────────────

export function getResumes(userId: string): ResumeData[] {
  if (!userId) return [];
  const resumes = getStored<ResumeData[]>(STORAGE_RESUMES_KEY, []);
  return resumes
    .filter((r) => r.userId === userId)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function getResumeById(id: string, userId: string): ResumeData | undefined {
  if (!userId) return undefined;
  const resumes = getStored<ResumeData[]>(STORAGE_RESUMES_KEY, []);
  return resumes.find((r) => r.id === id && r.userId === userId);
}

export function saveResume(resume: Partial<ResumeData>, userId: string): ResumeData {
  if (!userId) throw new Error('Authentication required to save resumes.');
  const resumes = getStored<ResumeData[]>(STORAGE_RESUMES_KEY, []);
  const now = new Date().toISOString();

  if (resume.id && resume.id !== 'live' && resume.id !== 'sample') {
    const idx = resumes.findIndex((r) => r.id === resume.id && r.userId === userId);
    if (idx !== -1) {
      const updated = {
        ...resumes[idx],
        ...resume,
        userId,
        updatedAt: now,
      } as ResumeData;
      resumes[idx] = updated;
      setStored(STORAGE_RESUMES_KEY, resumes);
      logActivity(userId, 'UPDATE_RESUME', `Updated resume: ${updated.title}`);
      return updated;
    }
  }

  const newResume: ResumeData = {
    id: `res_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId,
    title: resume.title || 'My Professional Resume',
    templateId: resume.templateId || 'professional_single_column',
    accentColor: resume.accentColor || '#111827',
    personal: resume.personal || {
      fullName: '',
      email: '',
      phone: '',
      address: '',
      linkedin: '',
      github: '',
      portfolio: '',
    },
    career: resume.career || {
      targetRole: '',
      careerObjective: '',
      professionalSummary: '',
      experienceLevel: 'Fresher',
    },
    education: resume.education || [],
    experience: resume.experience || [],
    skills: resume.skills || {
      programmingLanguages: [],
      frameworks: [],
      tools: [],
      technical: [],
      soft: [],
    },
    projects: resume.projects || [],
    additional: resume.additional || {
      certifications: [],
      internships: [],
      awards: [],
      languages: [],
      codingPlatforms: '',
    },
    createdAt: now,
    updatedAt: now,
  };

  resumes.unshift(newResume);
  setStored(STORAGE_RESUMES_KEY, resumes);
  logActivity(userId, 'CREATE_RESUME', `Created new resume: ${newResume.title}`);
  return newResume;
}

export function deleteResume(id: string, userId: string): void {
  if (!userId) return;
  let resumes = getStored<ResumeData[]>(STORAGE_RESUMES_KEY, []);
  const target = resumes.find((r) => r.id === id && r.userId === userId);
  if (!target) return;
  resumes = resumes.filter((r) => !(r.id === id && r.userId === userId));
  setStored(STORAGE_RESUMES_KEY, resumes);
  logActivity(userId, 'DELETE_RESUME', `Deleted resume: ${target.title}`);
}

// ── Cover Letters API (Strictly Scoped to userId) ─────────────

export function getCoverLetters(userId: string): CoverLetterData[] {
  if (!userId) return [];
  const letters = getStored<CoverLetterData[]>(STORAGE_COVER_LETTERS_KEY, []);
  return letters
    .filter((l) => l.userId === userId)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function saveCoverLetter(letter: Partial<CoverLetterData>, userId: string): CoverLetterData {
  if (!userId) throw new Error('Authentication required to save cover letters.');
  const letters = getStored<CoverLetterData[]>(STORAGE_COVER_LETTERS_KEY, []);
  const now = new Date().toISOString();

  if (letter.id) {
    const idx = letters.findIndex((l) => l.id === letter.id && l.userId === userId);
    if (idx !== -1) {
      const updated = {
        ...letters[idx],
        ...letter,
        userId,
        updatedAt: now,
      } as CoverLetterData;
      letters[idx] = updated;
      setStored(STORAGE_COVER_LETTERS_KEY, letters);
      return updated;
    }
  }

  const newLetter: CoverLetterData = {
    id: `cl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId,
    companyName: letter.companyName || 'Target Company',
    jobTitle: letter.jobTitle || 'Target Position',
    jobDescription: letter.jobDescription || '',
    tone: letter.tone || 'Professional',
    content: letter.content || '',
    createdAt: now,
    updatedAt: now,
  };

  letters.unshift(newLetter);
  setStored(STORAGE_COVER_LETTERS_KEY, letters);
  logActivity(
    userId,
    'CREATE_COVER_LETTER',
    `Generated cover letter for ${newLetter.jobTitle} at ${newLetter.companyName}`
  );
  return newLetter;
}

export function deleteCoverLetter(id: string, userId: string): void {
  if (!userId) return;
  let letters = getStored<CoverLetterData[]>(STORAGE_COVER_LETTERS_KEY, []);
  const target = letters.find((l) => l.id === id && l.userId === userId);
  if (!target) return;
  letters = letters.filter((l) => !(l.id === id && l.userId === userId));
  setStored(STORAGE_COVER_LETTERS_KEY, letters);
  logActivity(userId, 'DELETE_COVER_LETTER', `Deleted cover letter for ${target.companyName}`);
}

// ── User Activity & Statistics ────────────────────────────────

export function logActivity(
  userId: string,
  activityType: UserActivity['activityType'],
  description: string
): void {
  if (!userId) return;
  const activities = getStored<UserActivity[]>(STORAGE_ACTIVITIES_KEY, []);
  const newActivity: UserActivity = {
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId,
    activityType,
    description,
    createdAt: new Date().toISOString(),
  };
  activities.unshift(newActivity);
  setStored(STORAGE_ACTIVITIES_KEY, activities.slice(0, 100));
}

export function getUserActivities(userId: string): UserActivity[] {
  if (!userId) return [];
  const activities = getStored<UserActivity[]>(STORAGE_ACTIVITIES_KEY, []);
  return activities.filter((a) => a.userId === userId);
}

export function getUserStatistics(userId: string): {
  totalResumes: number;
  totalCoverLetters: number;
  totalDocuments: number;
  lastUpdated: string;
} {
  const resumes = getResumes(userId);
  const coverLetters = getCoverLetters(userId);

  const allDates = [
    ...resumes.map((r) => new Date(r.updatedAt).getTime()),
    ...coverLetters.map((c) => new Date(c.updatedAt).getTime()),
  ].filter((d) => !isNaN(d));

  let lastUpdated = 'No activity yet';
  if (allDates.length > 0) {
    const mostRecent = new Date(Math.max(...allDates));
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - mostRecent.getTime()) / (1000 * 60 * 60));
    if (diffHours < 1) lastUpdated = 'Just now';
    else if (diffHours < 24) lastUpdated = 'Today';
    else if (diffHours < 48) lastUpdated = 'Yesterday';
    else lastUpdated = `${Math.floor(diffHours / 24)} days ago`;
  }

  return {
    totalResumes: resumes.length,
    totalCoverLetters: coverLetters.length,
    totalDocuments: resumes.length + coverLetters.length,
    lastUpdated,
  };
}
