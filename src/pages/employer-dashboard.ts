import { initNavbar } from '../components/navbar.js';
import { ApplicationStatus } from '../types/models.js';
import { enforceRoleGuard, escapeHtml, getEl } from '../utils/dom.js';
import {
  addNotification,
  getApplications,
  getCurrentUser,
  getJobs,
  saveApplications,
  saveJobs
} from '../utils/storage.js';

if (enforceRoleGuard('employer')) {
  initNavbar('dashboard');
  renderEmployerDashboard();
}

function renderEmployerDashboard(): void {
  const user = getCurrentUser();
  if (!user) return;

  const welcomeEl = getEl<HTMLElement>('employer-welcome');
  if (welcomeEl) {
    welcomeEl.textContent = `${user.companyName || user.name} — Employer Dashboard`;
  }

  const allJobs = getJobs();
  const myJobs = allJobs.filter((j) => j.employerId === user.id || j.company === user.companyName);
  const myJobIds = new Set(myJobs.map((j) => j.id));
  const myApps = getApplications().filter((a) => myJobIds.has(a.jobId));

  const statsEl = getEl<HTMLElement>('employer-stats');
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="stat-card"><div class="stat-label">Active Listings</div><div class="stat-value">${myJobs.filter((j) => j.status === 'Active').length}</div></div>
      <div class="stat-card"><div class="stat-label">Total Listings</div><div class="stat-value">${myJobs.length}</div></div>
      <div class="stat-card"><div class="stat-label">Total Applicants</div><div class="stat-value">${myApps.length}</div></div>
      <div class="stat-card"><div class="stat-label">Shortlisted</div><div class="stat-value">${myApps.filter((a) => a.status === 'Shortlisted').length}</div></div>
    `;
  }

  const jobsTbody = getEl<HTMLElement>('employer-jobs-tbody');
  if (jobsTbody) {
    jobsTbody.innerHTML = myJobs
      .map(
        (job) => `
      <tr>
        <td style="font-weight:600;">${escapeHtml(job.title)}</td>
        <td>${escapeHtml(job.location)}</td>
        <td><span class="badge badge-navy">${escapeHtml(job.type)}</span></td>
        <td><span class="badge ${job.status === 'Active' ? 'badge-success' : 'badge-gray'}">${escapeHtml(job.status)}</span></td>
        <td style="display:flex; gap:0.5rem;">
          <button type="button" class="btn btn-secondary btn-sm toggle-job-btn" data-id="${escapeHtml(job.id)}">
            ${job.status === 'Active' ? 'Close' : 'Reopen'}
          </button>
          <button type="button" class="btn btn-danger btn-sm delete-job-btn" data-id="${escapeHtml(job.id)}">Delete</button>
        </td>
      </tr>
    `
      )
      .join('');

    jobsTbody.querySelectorAll<HTMLButtonElement>('.toggle-job-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const updated = getJobs().map((j) =>
          j.id === btn.dataset.id
            ? { ...j, status: j.status === 'Active' ? ('Closed' as const) : ('Active' as const) }
            : j
        );
        saveJobs(updated);
        renderEmployerDashboard();
      });
    });

    jobsTbody.querySelectorAll<HTMLButtonElement>('.delete-job-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const updated = getJobs().filter((j) => j.id !== btn.dataset.id);
        saveJobs(updated);
        renderEmployerDashboard();
      });
    });
  }

  const appsTbody = getEl<HTMLElement>('employer-apps-tbody');
  if (appsTbody) {
    appsTbody.innerHTML = myApps
      .map(
        (app) => `
      <tr>
        <td><strong>${escapeHtml(app.candidateName)}</strong><br/><span class="text-muted" style="font-size:0.8rem;">${escapeHtml(app.candidateEmail)}</span></td>
        <td>${escapeHtml(app.jobTitle)}</td>
        <td>${escapeHtml(app.appliedDate)}</td>
        <td><span class="badge badge-navy">${escapeHtml(app.status)}</span></td>
        <td>
          <select class="form-control status-select" data-id="${escapeHtml(app.id)}" style="width:auto; padding:0.35rem 0.6rem;">
            <option value="Applied" ${app.status === 'Applied' || app.status === 'Pending' ? 'selected' : ''}>Applied</option>
            <option value="Under Review" ${app.status === 'Under Review' || app.status === 'Reviewed' ? 'selected' : ''}>Under Review</option>
            <option value="Shortlisted" ${app.status === 'Shortlisted' ? 'selected' : ''}>Shortlisted</option>
            <option value="Interview Scheduled" ${app.status === 'Interview Scheduled' ? 'selected' : ''}>Interview Scheduled</option>
            <option value="Rejected" ${app.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
            <option value="Hired" ${app.status === 'Hired' ? 'selected' : ''}>Hired</option>
          </select>
        </td>
      </tr>
    `
      )
      .join('');

    appsTbody.querySelectorAll<HTMLSelectElement>('.status-select').forEach((select) => {
      select.addEventListener('change', () => {
        const nextStatus = select.value as ApplicationStatus;
        const today = new Date().toISOString().split('T')[0];
        const apps = getApplications().map((a) => {
          if (a.id !== select.dataset.id || !myJobIds.has(a.jobId)) return a;
          const history = a.statusHistory ? [...a.statusHistory] : [{ status: a.status, date: a.appliedDate }];
          history.push({ status: nextStatus, date: today });
          addNotification(
            a.candidateId,
            'Application Status Updated',
            `Your application for ${a.jobTitle} at ${a.company} is now ${nextStatus}.`
          );
          return { ...a, status: nextStatus, statusHistory: history };
        });
        saveApplications(apps);
        renderEmployerDashboard();
      });
    });
  }
}
