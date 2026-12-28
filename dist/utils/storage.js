import { INITIAL_APPLICATIONS, INITIAL_COMPANIES, INITIAL_JOBS, INITIAL_USERS } from '../data/mockData.js';
const KEYS = {
    JOBS: 'jobbridge_jobs',
    USERS: 'jobbridge_users',
    COMPANIES: 'jobbridge_companies',
    APPLICATIONS: 'jobbridge_applications',
    SAVED_JOBS: 'jobbridge_saved_jobs',
    CURRENT_USER: 'jobbridge_current_user'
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
    return readStore(KEYS.JOBS, INITIAL_JOBS);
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
