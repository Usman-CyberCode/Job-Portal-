import { initNavbar } from '../components/navbar.js';
import { enforceRoleGuard, escapeHtml, getEl } from '../utils/dom.js';
import { addNotification, getApplications, getCurrentUser, getJobs, saveApplications } from '../utils/storage.js';
if (enforceRoleGuard('candidate')) {
    initNavbar('applications');
    renderApplications();
}
function getStatusBadgeClass(status) {
    if (status === 'Shortlisted' || status === 'Hired' || status === 'Interview Scheduled') {
        return 'badge-success';
    }
    if (status === 'Rejected') {
        return 'badge-danger';
    }
    return 'badge-warning';
}
function renderApplications() {
    const tbody = getEl('applications-tbody');
    const user = getCurrentUser();
    if (!tbody || !user)
        return;
    const apps = getApplications().filter((a) => a.candidateId === user.id);
    if (apps.length === 0) {
        tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align:center; padding:2.5rem;" class="text-muted">
          You haven't applied to any jobs yet. <a href="jobs.html" style="color:var(--blue); font-weight:600;">Browse Jobs</a>
        </td>
      </tr>
    `;
        return;
    }
    const allJobs = getJobs();
    tbody.innerHTML = apps
        .map((app) => {
        const history = app.statusHistory && app.statusHistory.length > 0
            ? app.statusHistory
            : [{ status: app.status, date: app.appliedDate }];
        const timelineHtml = history
            .map((ev) => `<span class="badge badge-gray" style="margin-right:0.35rem; margin-top:0.25rem;">${escapeHtml(ev.status)} (${escapeHtml(ev.date)})</span>`)
            .join('');
        return `
        <tr>
          <td>
            <a href="job-details.html?id=${encodeURIComponent(app.jobId)}" style="font-weight:600; color:var(--blue);">${escapeHtml(app.jobTitle)}</a>
            <div style="margin-top:0.25rem;">${timelineHtml}</div>
          </td>
          <td>${escapeHtml(app.company)}</td>
          <td>${escapeHtml(app.appliedDate)}</td>
          <td><span class="badge ${getStatusBadgeClass(app.status)}">${escapeHtml(app.status)}</span></td>
          <td>
            <button type="button" class="btn btn-danger btn-sm withdraw-btn" data-id="${escapeHtml(app.id)}">Withdraw</button>
          </td>
        </tr>
      `;
    })
        .join('');
    tbody.querySelectorAll('.withdraw-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            const target = getApplications().find((a) => a.id === id);
            const updated = getApplications().filter((a) => a.id !== id);
            saveApplications(updated);
            if (target) {
                const job = allJobs.find((j) => j.id === target.jobId);
                if (job?.employerId) {
                    addNotification(job.employerId, 'Application Withdrawn', `${user.name} withdrew their application for ${target.jobTitle}.`);
                }
            }
            renderApplications();
        });
    });
}
