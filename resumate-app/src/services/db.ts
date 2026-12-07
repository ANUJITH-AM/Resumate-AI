import { User, ResumeData, CoverLetterData, UserActivity } from '../types';

const TOKEN_KEY = 'resumate_auth_token_v1';
const USER_CACHE_KEY = 'resumate_auth_user_v1';
const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) || '').trim().replace(/\/+$/, '');

export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

function setAuthSession(token: string, user: User): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
}

export function clearAuthSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_CACHE_KEY);
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> || {}),
  };
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(apiUrl(path), { ...options, headers });
  } catch {
    throw new Error('Unable to reach the authentication server. Please verify the backend is running.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && !path.includes('/api/auth/login')) {
      clearAuthSession();
    }
    if (res.status === 404 && !data.detail && !data.message) {
      throw new Error(
        `API endpoint not found (${path}). Verify the FastAPI backend is running or VITE_API_BASE_URL / Vercel rewrites are configured.`
      );
    }
    throw new Error(data.detail || data.message || `Request failed (${res.status})`);
  }
  return data as T;
}

export function initDB(): void {
  // Database initialization is handled by the SQLite backend on startup.
}

export function getCurrentUser(): User | null {
  const token = getAuthToken();
  const raw = localStorage.getItem(USER_CACHE_KEY);
  if (!token || !raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export async function verifySession(): Promise<User | null> {
  const token = getAuthToken();
  if (!token) {
    clearAuthSession();
    return null;
  }
  try {
    const res = await apiFetch<{ user: User }>('/api/auth/me');
    localStorage.setItem(USER_CACHE_KEY, JSON.stringify(res.user));
    return res.user;
  } catch {
    clearAuthSession();
    return null;
  }
}

export async function registerUser(
  fullName: string,
  email: string,
  password: string
): Promise<User> {
  const res = await apiFetch<{ user: User; token: string }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ fullName, email, password }),
  });
  setAuthSession(res.token, res.user);
  return res.user;
}

export async function loginUser(email: string, password: string): Promise<User> {
  const res = await apiFetch<{ user: User; token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setAuthSession(res.token, res.user);
  return res.user;
}

export async function resetUserPassword(email: string, newPassword: string): Promise<User> {
  const res = await apiFetch<{ user: User; token: string }>('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ email, newPassword }),
  });
  setAuthSession(res.token, res.user);
  return res.user;
}

export async function logoutUser(): Promise<void> {
  const token = getAuthToken();
  clearAuthSession();
  if (token) {
    await fetch(apiUrl('/api/auth/logout'), {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
  }
}

export async function updateUserProfile(
  _userId: string,
  updates: { fullName?: string; password?: string }
): Promise<User | null> {
  const res = await apiFetch<{ user: User }>('/api/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
  localStorage.setItem(USER_CACHE_KEY, JSON.stringify(res.user));
  return res.user;
}

export interface WorkspacePayload {
  resumes: ResumeData[];
  coverLetters: CoverLetterData[];
  activities: UserActivity[];
  stats: {
    totalResumes: number;
    totalCoverLetters: number;
    totalDocuments: number;
    lastUpdated: string;
  };
}

export async function fetchUserWorkspace(): Promise<WorkspacePayload> {
  return apiFetch<WorkspacePayload>('/api/documents');
}

export async function saveResume(
  resume: Partial<ResumeData>,
  _userId: string
): Promise<ResumeData> {
  const res = await apiFetch<{ resume: ResumeData }>('/api/resumes', {
    method: 'POST',
    body: JSON.stringify({ data: resume }),
  });
  return res.resume;
}

export async function deleteResume(id: string, _userId: string): Promise<void> {
  await apiFetch<{ ok: boolean }>(`/api/resumes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function saveCoverLetter(
  letter: Partial<CoverLetterData>,
  _userId: string
): Promise<CoverLetterData> {
  const res = await apiFetch<{ coverLetter: CoverLetterData }>('/api/cover-letters', {
    method: 'POST',
    body: JSON.stringify({ data: letter }),
  });
  return res.coverLetter;
}

export async function deleteCoverLetter(id: string, _userId: string): Promise<void> {
  await apiFetch<{ ok: boolean }>(`/api/cover-letters/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
