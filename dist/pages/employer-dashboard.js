import { initNavbar } from '../components/navbar.js';
import { enforceRoleGuard, escapeHtml, getEl } from '../utils/dom.js';
import { addNotification, getApplications, getCandidateProfiles, getCurrentUser, getJobs, getResumes, saveApplications, saveJobs } from '../utils/storage.js';
if (enforceRoleGuard('employer')) {
    initNavbar('dashboard');
    renderEmployerDashboard();
}
function renderEmployerDashboard() {
    const user = getCurrentUser();
    if (!user)
        return;
    const welcomeEl = getEl('employer-welcome');
    if (welcomeEl) {
        welcomeEl.textContent = `${user.companyName || user.name} — Employer Dashboard`;
    }
    const allJobs = getJobs();
    const myJobs = allJobs.filter((j) => j.employerId === user.id || j.company === user.companyName);
    const myJobIds = new Set(myJobs.map((j) => j.id));
    const allApps = getApplications();
    const myApps = allApps.filter((a) => myJobIds.has(a.jobId));
    const statsEl = getEl('employer-stats');
    if (statsEl) {
        statsEl.innerHTML = `
      <div class="stat-card"><div class="stat-label">Active Listings</div><div class="stat-value">${myJobs.filter((j) => j.status === 'Active').length}</div></div>
      <div class="stat-card"><div class="stat-label">Total Listings</div><div class="stat-value">${myJobs.length}</div></div>
      <div class="stat-card"><div class="stat-label">Total Applicants</div><div class="stat-value">${myApps.length}</div></div>
      <div class="stat-card"><div class="stat-label">Shortlisted</div><div class="stat-value">${myApps.filter((a) => a.status === 'Shortlisted').length}</div></div>
    `;
    }
    const jobsTbody = getEl('employer-jobs-tbody');
    if (jobsTbody) {
        jobsTbody.innerHTML =
            myJobs.length === 0
                ? `<tr><td colspan="6" class="text-muted" style="text-align:center; padding:1.5rem;">No jobs posted yet.</td></tr>`
                : myJobs
                    .map((job) => {
                    const appCount = myApps.filter((a) => a.jobId === job.id).length;
                    return `
              <tr>
                <td style="font-weight:600;">${escapeHtml(job.title)}</td>
                <td>${escapeHtml(job.location)}</td>
                <td>${appCount}</td>
                <td>${escapeHtml(job.expiryDate ?? 'No expiry')}</td>
                <td><span class="badge ${job.status === 'Active' ? 'badge-success' : 'badge-gray'}">${escapeHtml(job.status)}</span></td>
                <td style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                  <a href="post-job.html?edit=${encodeURIComponent(job.id)}" class="btn btn-secondary btn-sm">Edit</a>
                  <button type="button" class="btn btn-secondary btn-sm toggle-job-btn" data-id="${escapeHtml(job.id)}">
                    ${job.status === 'Active' ? 'Close' : 'Reopen'}
                  </button>
                  <button type="button" class="btn btn-danger btn-sm delete-job-btn" data-id="${escapeHtml(job.id)}">Delete</button>
                </td>
              </tr>
            `;
                })
                    .join('');
        jobsTbody.querySelectorAll('.toggle-job-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const updated = getJobs().map((j) => j.id === btn.dataset.id && (j.employerId === user.id || j.company === user.companyName)
                    ? { ...j, status: j.status === 'Active' ? 'Closed' : 'Active' }
                    : j);
                saveJobs(updated);
                renderEmployerDashboard();
            });
        });
        jobsTbody.querySelectorAll('.delete-job-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                if (!window.confirm('Are you sure you want to delete this job listing? Application history will be preserved.')) {
                    return;
                }
                const updated = getJobs().filter((j) => !(j.id === btn.dataset.id && (j.employerId === user.id || j.company === user.companyName)));
                saveJobs(updated);
                renderEmployerDashboard();
            });
        });
    }
    const jobFilterSelect = getEl('app-filter-job');
    const statusFilterSelect = getEl('app-filter-status');
    const nameFilterInput = getEl('app-filter-name');
    if (jobFilterSelect && jobFilterSelect.options.length <= 1) {
        myJobs.forEach((j) => {
            const opt = document.createElement('option');
            opt.value = j.id;
            opt.textContent = j.title;
            jobFilterSelect.appendChild(opt);
        });
    }
    const renderApplicantsTable = () => {
        const appsTbody = getEl('employer-apps-tbody');
        if (!appsTbody)
            return;
        const jobFilter = jobFilterSelect?.value ?? '';
        const statusFilter = statusFilterSelect?.value ?? '';
        const nameFilter = (nameFilterInput?.value ?? '').trim().toLowerCase();
        const filteredApps = myApps.filter((app) => {
            const matchJob = !jobFilter || app.jobId === jobFilter;
            const matchStatus = !statusFilter || app.status === statusFilter;
            const matchName = !nameFilter ||
                app.candidateName.toLowerCase().includes(nameFilter) ||
                app.candidateEmail.toLowerCase().includes(nameFilter);
            return matchJob && matchStatus && matchName;
        });
        appsTbody.innerHTML =
            filteredApps.length === 0
                ? `<tr><td colspan="6" class="text-muted" style="text-align:center; padding:1.5rem;">No matching applications found.</td></tr>`
                : filteredApps
                    .map((app) => `
            <tr>
              <td><strong>${escapeHtml(app.candidateName)}</strong><br/><span class="text-muted" style="font-size:0.82rem;">${escapeHtml(app.candidateEmail)}</span></td>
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
              <td>
                <button type="button" class="btn btn-outline-navy btn-sm view-applicant-btn" data-id="${escapeHtml(app.id)}">View</button>
              </td>
            </tr>
          `)
                    .join('');
        appsTbody.querySelectorAll('.status-select').forEach((select) => {
            select.addEventListener('change', () => {
                const nextStatus = select.value;
                const today = new Date().toISOString().split('T')[0];
                const apps = getApplications().map((a) => {
                    if (a.id !== select.dataset.id || !myJobIds.has(a.jobId))
                        return a;
                    const history = a.statusHistory ? [...a.statusHistory] : [{ status: a.status, date: a.appliedDate }];
                    history.push({ status: nextStatus, date: today });
                    addNotification(a.candidateId, 'Application Status Updated', `Your application for ${a.jobTitle} at ${a.company} is now ${nextStatus}.`);
                    return { ...a, status: nextStatus, statusHistory: history };
                });
                saveApplications(apps);
                renderEmployerDashboard();
            });
        });
        appsTbody.querySelectorAll('.view-applicant-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const app = myApps.find((a) => a.id === btn.dataset.id);
                const detailPanel = getEl('applicant-detail-panel');
                if (!app || !detailPanel)
                    return;
                const profile = getCandidateProfiles().find((p) => p.userId === app.candidateId);
                const resume = getResumes().find((r) => r.candidateId === app.candidateId);
                const skills = resume?.skills ?? profile?.skills ?? [];
                detailPanel.innerHTML = `
          <div class="card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
              <h3 style="font-size:1.15rem; font-weight:700; color:var(--navy);">Applicant Details: ${escapeHtml(app.candidateName)}</h3>
              <button type="button" class="btn btn-secondary btn-sm" id="close-applicant-panel">Close</button>
            </div>
            <p class="text-muted" style="margin-bottom:0.75rem;">${escapeHtml(app.candidateEmail)} &middot; Applied for <strong>${escapeHtml(app.jobTitle)}</strong> on ${escapeHtml(app.appliedDate)}</p>
            <div style="margin-bottom:1rem;">
              <strong>Cover Letter:</strong>
              <p class="text-muted" style="margin-top:0.25rem;">${escapeHtml(app.coverLetter)}</p>
            </div>
            ${profile || resume
                    ? `
                <div style="border-top:1px solid var(--border); padding-top:1rem;">
                  <p><strong>Location:</strong> ${escapeHtml(resume?.location ?? profile?.location ?? 'Not specified')}</p>
                  <p><strong>Education:</strong> ${escapeHtml(resume?.education ?? profile?.education ?? 'Not specified')}</p>
                  <p><strong>Experience:</strong> ${escapeHtml(resume?.experience ?? profile?.experience ?? 'Not specified')}</p>
                  <p><strong>Skills:</strong> ${skills.length > 0 ? skills.map(escapeHtml).join(', ') : 'Not specified'}</p>
                </div>
              `
                    : `<p class="text-muted">Candidate has not completed a full profile or resume yet.</p>`}
          </div>
        `;
                getEl('close-applicant-panel')?.addEventListener('click', () => {
                    detailPanel.innerHTML = '';
                });
            });
        });
    };
    renderApplicantsTable();
    nameFilterInput?.addEventListener('input', renderApplicantsTable);
    jobFilterSelect?.addEventListener('change', renderApplicantsTable);
    statusFilterSelect?.addEventListener('change', renderApplicantsTable);
}
