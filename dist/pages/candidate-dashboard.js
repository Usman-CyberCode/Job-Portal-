import { initNavbar } from '../components/navbar.js';
import { enforceRoleGuard, escapeHtml, getEl } from '../utils/dom.js';
import { getApplications, getCandidateProfiles, getCurrentUser, getJobs, getJobViews, getSavedJobIds, toggleSavedJobId } from '../utils/storage.js';
import { calculateProfileCompletion } from './candidate-profile.js';
if (enforceRoleGuard('candidate')) {
    initNavbar('dashboard');
    renderCandidateDashboard();
}
function renderCandidateDashboard() {
    const user = getCurrentUser();
    if (!user)
        return;
    const welcomeEl = getEl('candidate-welcome');
    if (welcomeEl)
        welcomeEl.textContent = `Welcome, ${user.name}`;
    const profile = getCandidateProfiles().find((p) => p.userId === user.id);
    const { percentage, missing } = calculateProfileCompletion(profile ?? { fullName: user.name, email: user.email });
    const badgeEl = getEl('dash-profile-badge');
    const barEl = getEl('dash-profile-bar');
    const hintEl = getEl('dash-profile-hint');
    if (badgeEl)
        badgeEl.textContent = `${percentage}%`;
    if (barEl)
        barEl.style.width = `${percentage}%`;
    if (hintEl) {
        hintEl.textContent =
            missing.length === 0
                ? 'Your profile is complete and ready for employers.'
                : `Incomplete sections: ${missing.join(', ')}`;
    }
    const apps = getApplications().filter((a) => a.candidateId === user.id);
    const savedIds = getSavedJobIds();
    const shortlisted = apps.filter((a) => a.status === 'Shortlisted').length;
    const statsEl = getEl('candidate-stats');
    if (statsEl) {
        statsEl.innerHTML = `
      <div class="stat-card"><div class="stat-label">Total Applications</div><div class="stat-value">${apps.length}</div></div>
      <div class="stat-card"><div class="stat-label">Shortlisted</div><div class="stat-value">${shortlisted}</div></div>
      <div class="stat-card"><div class="stat-label">Saved Jobs</div><div class="stat-value">${savedIds.length}</div></div>
      <div class="stat-card"><div class="stat-label">Profile Status</div><div class="stat-value" style="font-size:1.25rem; color:var(--success-text);">Active</div></div>
    `;
    }
    const recentTbody = getEl('recent-apps-tbody');
    if (recentTbody) {
        const recent = apps.slice(0, 4);
        recentTbody.innerHTML =
            recent.length === 0
                ? `<tr><td colspan="4" class="text-muted" style="text-align:center; padding:1.5rem;">No applications submitted yet.</td></tr>`
                : recent
                    .map((app) => {
                    const badgeClass = app.status === 'Shortlisted'
                        ? 'badge-success'
                        : app.status === 'Rejected'
                            ? 'badge-danger'
                            : 'badge-warning';
                    return `
                <tr>
                  <td><a href="job-details.html?id=${encodeURIComponent(app.jobId)}" style="font-weight:600; color:var(--primary-blue);">${escapeHtml(app.jobTitle)}</a></td>
                  <td>${escapeHtml(app.company)}</td>
                  <td>${escapeHtml(app.appliedDate)}</td>
                  <td><span class="badge ${badgeClass}">${escapeHtml(app.status)}</span></td>
                </tr>
              `;
                })
                    .join('');
    }
    const savedListEl = getEl('saved-jobs-list');
    if (!savedListEl)
        return;
    const savedJobs = getJobs().filter((j) => savedIds.includes(j.id));
    if (savedJobs.length === 0) {
        savedListEl.innerHTML = `
      <div class="card" style="text-align:center; padding:2.5rem;">
        <p class="text-muted">No saved jobs yet. <a href="jobs.html" style="color:var(--navy-700); font-weight:600;">Explore open positions</a></p>
      </div>
    `;
        return;
    }
    savedListEl.innerHTML = savedJobs
        .map((job) => `
      <div class="card" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
        <div>
          <h3 class="job-title">${escapeHtml(job.title)}</h3>
          <p class="text-muted">${escapeHtml(job.company)} • ${escapeHtml(job.location)} • ${escapeHtml(job.salary)}</p>
        </div>
        <div style="display:flex; gap:0.5rem;">
          <a href="job-details.html?id=${encodeURIComponent(job.id)}" class="btn btn-primary btn-sm">Apply</a>
          <button type="button" class="btn btn-secondary btn-sm remove-saved-btn" data-id="${escapeHtml(job.id)}">Remove</button>
        </div>
      </div>
    `)
        .join('');
    savedListEl.querySelectorAll('.remove-saved-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            if (btn.dataset.id) {
                toggleSavedJobId(btn.dataset.id);
                renderCandidateDashboard();
            }
        });
    });
    const recentViewsEl = getEl('recent-views-list');
    if (recentViewsEl) {
        const views = getJobViews().filter((v) => v.userId === user.id).slice(0, 5);
        const allJobs = getJobs();
        const viewedJobs = views
            .map((v) => allJobs.find((j) => j.id === v.jobId))
            .filter((j) => Boolean(j));
        if (viewedJobs.length === 0) {
            recentViewsEl.innerHTML = `
        <div class="card" style="text-align:center; padding:2rem;">
          <p class="text-muted">No recently viewed jobs yet. Open any job listing to see it here.</p>
        </div>
      `;
        }
        else {
            recentViewsEl.innerHTML = viewedJobs
                .map((job) => `
          <div class="card" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
            <div>
              <h3 class="job-title">${escapeHtml(job.title)}</h3>
              <p class="text-muted">${escapeHtml(job.company)} &middot; ${escapeHtml(job.location)} &middot; ${escapeHtml(job.salary)}</p>
            </div>
            <a href="job-details.html?id=${encodeURIComponent(job.id)}" class="btn btn-outline-navy btn-sm">View Details</a>
          </div>
        `)
                .join('');
        }
    }
}
