import { initNavbar } from '../components/navbar.js';
import { enforceRoleGuard, escapeHtml, getEl } from '../utils/dom.js';
import { getApplications, getCurrentUser, saveApplications } from '../utils/storage.js';
if (enforceRoleGuard('candidate')) {
    initNavbar('applications');
    renderApplications();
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
          You haven't applied to any jobs yet. <a href="jobs.html" style="color:var(--navy-700); font-weight:600;">Browse Jobs</a>
        </td>
      </tr>
    `;
        return;
    }
    tbody.innerHTML = apps
        .map((app) => {
        const badgeClass = app.status === 'Shortlisted'
            ? 'badge-success'
            : app.status === 'Rejected'
                ? 'badge-danger'
                : 'badge-warning';
        return `
        <tr>
          <td><a href="job-details.html?id=${encodeURIComponent(app.jobId)}" style="font-weight:600; color:var(--navy-700);">${escapeHtml(app.jobTitle)}</a></td>
          <td>${escapeHtml(app.company)}</td>
          <td>${escapeHtml(app.appliedDate)}</td>
          <td><span class="badge ${badgeClass}">${escapeHtml(app.status)}</span></td>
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
            const updated = getApplications().filter((a) => a.id !== id);
            saveApplications(updated);
            renderApplications();
        });
    });
}
