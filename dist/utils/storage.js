import { INITIAL_APPLICATIONS, INITIAL_CANDIDATE_PROFILES, INITIAL_COMPANIES, INITIAL_EMPLOYER_PROFILES, INITIAL_JOBS, INITIAL_NOTIFICATIONS, INITIAL_USERS, INITIAL_VERIFICATIONS } from '../data/mockData.js';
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
function readStore(key, fallback) {
    const raw = localStorage.getItem(key);
    if (!raw) {
        localStorage.setItem(key, JSON.stringify(fallback));
        return fallback;
    }
    try {
        return JSON.parse(raw);
    }
    catch {
        return fallback;
    }
}
function writeStore(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}
export function getJobs() {
    const jobs = readStore(KEYS.JOBS, INITIAL_JOBS);
    const today = new Date().toISOString().split('T')[0];
    let changed = false;
    const updated = jobs.map((job) => {
        if (job.status === 'Active' && job.expiryDate && job.expiryDate < today) {
            changed = true;
            return { ...job, status: 'Closed' };
        }
        return job;
    });
    if (changed) {
        writeStore(KEYS.JOBS, updated);
    }
    return updated;
}
export function saveJobs(jobs) {
    writeStore(KEYS.JOBS, jobs);
}
export function getUsers() {
    return readStore(KEYS.USERS, INITIAL_USERS);
}
export function saveUsers(users) {
    writeStore(KEYS.USERS, users);
}
export function getCompanies() {
    return readStore(KEYS.COMPANIES, INITIAL_COMPANIES);
}
export function saveCompanies(companies) {
    writeStore(KEYS.COMPANIES, companies);
}
export function getApplications() {
    return readStore(KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
}
export function saveApplications(apps) {
    writeStore(KEYS.APPLICATIONS, apps);
}
export function addApplicationSafely(app) {
    const apps = getApplications();
    const exists = apps.some((a) => a.jobId === app.jobId && a.candidateId === app.candidateId);
    if (exists)
        return false;
    apps.unshift(app);
    saveApplications(apps);
    return true;
}
export function getSavedJobIds() {
    return readStore(KEYS.SAVED_JOBS, []);
}
export function toggleSavedJobId(jobId) {
    const saved = getSavedJobIds();
    const exists = saved.includes(jobId);
    const updated = exists ? saved.filter((id) => id !== jobId) : [...saved, jobId];
    writeStore(KEYS.SAVED_JOBS, updated);
    return !exists;
}
export function getCurrentUser() {
    const raw = localStorage.getItem(KEYS.CURRENT_USER);
    if (!raw)
        return null;
    try {
        return JSON.parse(raw);
    }
    catch {
        return null;
    }
}
export function setCurrentUser(user) {
    if (user) {
        localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    }
    else {
        localStorage.removeItem(KEYS.CURRENT_USER);
    }
}
export function getCandidateProfiles() {
    return readStore(KEYS.CANDIDATE_PROFILES, INITIAL_CANDIDATE_PROFILES);
}
export function saveCandidateProfiles(profiles) {
    writeStore(KEYS.CANDIDATE_PROFILES, profiles);
}
export function getEmployerProfiles() {
    return readStore(KEYS.EMPLOYER_PROFILES, INITIAL_EMPLOYER_PROFILES);
}
export function saveEmployerProfiles(profiles) {
    writeStore(KEYS.EMPLOYER_PROFILES, profiles);
}
export function getResumes() {
    return readStore(KEYS.RESUMES, []);
}
export function saveResumes(resumes) {
    writeStore(KEYS.RESUMES, resumes);
}
export function getInterviews() {
    return readStore(KEYS.INTERVIEWS, []);
}
export function saveInterviews(interviews) {
    writeStore(KEYS.INTERVIEWS, interviews);
}
export function getNotifications() {
    return readStore(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
}
export function saveNotifications(notifications) {
    writeStore(KEYS.NOTIFICATIONS, notifications);
}
export function addNotification(userId, title, message) {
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
export function getJobReports() {
    return readStore(KEYS.JOB_REPORTS, []);
}
export function saveJobReports(reports) {
    writeStore(KEYS.JOB_REPORTS, reports);
}
export function getVerifications() {
    return readStore(KEYS.VERIFICATIONS, INITIAL_VERIFICATIONS);
}
export function saveVerifications(verifications) {
    writeStore(KEYS.VERIFICATIONS, verifications);
}
export function getJobViews() {
    return readStore(KEYS.JOB_VIEWS, []);
}
export function recordJobView(userId, jobId) {
    const views = getJobViews().filter((v) => !(v.userId === userId && v.jobId === jobId));
    views.unshift({
        id: `view-${Date.now()}`,
        userId,
        jobId,
        viewedAt: new Date().toISOString().split('T')[0]
    });
    writeStore(KEYS.JOB_VIEWS, views.slice(0, 20));
}
export function getCompareJobIds() {
    return readStore(KEYS.COMPARE_JOBS, []);
}
export function toggleCompareJobId(jobId) {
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
export function clearCompareJobIds() {
    writeStore(KEYS.COMPARE_JOBS, []);
}
