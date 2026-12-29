import {
  Application,
  CandidateProfile,
  Company,
  CompanyVerification,
  EmployerProfile,
  Interview,
  Job,
  JobReport,
  JobView,
  Notification,
  Resume,
  User
} from '../types/models.js';
import {
  INITIAL_APPLICATIONS,
  INITIAL_CANDIDATE_PROFILES,
  INITIAL_COMPANIES,
  INITIAL_EMPLOYER_PROFILES,
  INITIAL_JOBS,
  INITIAL_NOTIFICATIONS,
  INITIAL_USERS,
  INITIAL_VERIFICATIONS
} from '../data/mockData.js';

const KEYS = {
  JOBS: 'jobbridge_jobs',
  USERS: 'jobbridge_users',
  COMPANIES: 'jobbridge_companies',
  APPLICATIONS: 'jobbridge_applications',
  SAVED_JOBS: 'jobbridge_saved_jobs',
  CURRENT_USER: 'jobbridge_current_user',
  CANDIDATE_PROFILES: 'jobbridge_candidate_profiles',
  EMPLOYER_PROFILES: 'jobbridge_employer_profiles',
  RESUMES: 'jobbridge_resumes',
  INTERVIEWS: 'jobbridge_interviews',
  NOTIFICATIONS: 'jobbridge_notifications',
  JOB_REPORTS: 'jobbridge_job_reports',
  VERIFICATIONS: 'jobbridge_verifications',
  JOB_VIEWS: 'jobbridge_job_views',
  COMPARE_JOBS: 'jobbridge_compare_jobs'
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
  const jobs = readStore<Job[]>(KEYS.JOBS, INITIAL_JOBS);
  const today = new Date().toISOString().split('T')[0];
  let changed = false;

  const updated = jobs.map((job) => {
    if (job.status === 'Active' && job.expiryDate && job.expiryDate < today) {
      changed = true;
      return { ...job, status: 'Closed' as const };
    }
    return job;
  });

  if (changed) {
    writeStore(KEYS.JOBS, updated);
  }
  return updated;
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

export function addApplicationSafely(app: Application): boolean {
  const apps = getApplications();
  const exists = apps.some((a) => a.jobId === app.jobId && a.candidateId === app.candidateId);
  if (exists) return false;
  apps.unshift(app);
  saveApplications(apps);
  return true;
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

export function getCandidateProfiles(): CandidateProfile[] {
  return readStore<CandidateProfile[]>(KEYS.CANDIDATE_PROFILES, INITIAL_CANDIDATE_PROFILES);
}

export function saveCandidateProfiles(profiles: CandidateProfile[]): void {
  writeStore(KEYS.CANDIDATE_PROFILES, profiles);
}

export function getEmployerProfiles(): EmployerProfile[] {
  return readStore<EmployerProfile[]>(KEYS.EMPLOYER_PROFILES, INITIAL_EMPLOYER_PROFILES);
}

export function saveEmployerProfiles(profiles: EmployerProfile[]): void {
  writeStore(KEYS.EMPLOYER_PROFILES, profiles);
}

export function getResumes(): Resume[] {
  return readStore<Resume[]>(KEYS.RESUMES, []);
}

export function saveResumes(resumes: Resume[]): void {
  writeStore(KEYS.RESUMES, resumes);
}

export function getInterviews(): Interview[] {
  return readStore<Interview[]>(KEYS.INTERVIEWS, []);
}

export function saveInterviews(interviews: Interview[]): void {
  writeStore(KEYS.INTERVIEWS, interviews);
}

export function getNotifications(): Notification[] {
  return readStore<Notification[]>(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
}

export function saveNotifications(notifications: Notification[]): void {
  writeStore(KEYS.NOTIFICATIONS, notifications);
}

export function addNotification(userId: string, title: string, message: string): void {
  const notifications = getNotifications();
  notifications.unshift({
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId,
    title,
    message,
    read: false,
    createdAt: new Date().toISOString().split('T')[0]
  });
  saveNotifications(notifications);
}

export function getJobReports(): JobReport[] {
  return readStore<JobReport[]>(KEYS.JOB_REPORTS, []);
}

export function saveJobReports(reports: JobReport[]): void {
  writeStore(KEYS.JOB_REPORTS, reports);
}

export function getVerifications(): CompanyVerification[] {
  return readStore<CompanyVerification[]>(KEYS.VERIFICATIONS, INITIAL_VERIFICATIONS);
}

export function saveVerifications(verifications: CompanyVerification[]): void {
  writeStore(KEYS.VERIFICATIONS, verifications);
}

export function getJobViews(): JobView[] {
  return readStore<JobView[]>(KEYS.JOB_VIEWS, []);
}

export function recordJobView(userId: string, jobId: string): void {
  const views = getJobViews().filter((v) => !(v.userId === userId && v.jobId === jobId));
  views.unshift({
    id: `view-${Date.now()}`,
    userId,
    jobId,
    viewedAt: new Date().toISOString().split('T')[0]
  });
  writeStore(KEYS.JOB_VIEWS, views.slice(0, 20));
}

export function getCompareJobIds(): string[] {
  return readStore<string[]>(KEYS.COMPARE_JOBS, []);
}

export function toggleCompareJobId(jobId: string): { added: boolean; count: number; limitReached: boolean } {
  const current = getCompareJobIds();
  if (current.includes(jobId)) {
    const updated = current.filter((id) => id !== jobId);
    writeStore(KEYS.COMPARE_JOBS, updated);
    return { added: false, count: updated.length, limitReached: false };
  }
  if (current.length >= 3) {
    return { added: false, count: current.length, limitReached: true };
  }
  const updated = [...current, jobId];
  writeStore(KEYS.COMPARE_JOBS, updated);
  return { added: true, count: updated.length, limitReached: false };
}

export function clearCompareJobIds(): void {
  writeStore(KEYS.COMPARE_JOBS, []);
}
