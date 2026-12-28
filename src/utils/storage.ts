import { Application, Company, Job, User } from '../types/models.js';
import {
  INITIAL_APPLICATIONS,
  INITIAL_COMPANIES,
  INITIAL_JOBS,
  INITIAL_USERS
} from '../data/mockData.js';

const KEYS = {
  JOBS: 'jobbridge_jobs',
  USERS: 'jobbridge_users',
  COMPANIES: 'jobbridge_companies',
  APPLICATIONS: 'jobbridge_applications',
  SAVED_JOBS: 'jobbridge_saved_jobs',
  CURRENT_USER: 'jobbridge_current_user'
};

function readStore<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  if (!raw) {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStore<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

export function getJobs(): Job[] {
  return readStore<Job[]>(KEYS.JOBS, INITIAL_JOBS);
}

export function saveJobs(jobs: Job[]): void {
  writeStore(KEYS.JOBS, jobs);
}

export function getUsers(): User[] {
  return readStore<User[]>(KEYS.USERS, INITIAL_USERS);
}

export function saveUsers(users: User[]): void {
  writeStore(KEYS.USERS, users);
}

export function getCompanies(): Company[] {
  return readStore<Company[]>(KEYS.COMPANIES, INITIAL_COMPANIES);
}

export function saveCompanies(companies: Company[]): void {
  writeStore(KEYS.COMPANIES, companies);
}

export function getApplications(): Application[] {
  return readStore<Application[]>(KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
}

export function saveApplications(apps: Application[]): void {
  writeStore(KEYS.APPLICATIONS, apps);
}

export function getSavedJobIds(): string[] {
  return readStore<string[]>(KEYS.SAVED_JOBS, []);
}

export function toggleSavedJobId(jobId: string): boolean {
  const saved = getSavedJobIds();
  const exists = saved.includes(jobId);
  const updated = exists ? saved.filter((id) => id !== jobId) : [...saved, jobId];
  writeStore(KEYS.SAVED_JOBS, updated);
  return !exists;
}

export function getCurrentUser(): User | null {
  const raw = localStorage.getItem(KEYS.CURRENT_USER);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function setCurrentUser(user: User | null): void {
  if (user) {
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(KEYS.CURRENT_USER);
  }
}
