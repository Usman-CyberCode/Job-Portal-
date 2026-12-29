import { initNavbar } from '../components/navbar.js';
import { enforceRoleGuard, escapeHtml, getEl } from '../utils/dom.js';
import {
  getApplications,
  getCompanies,
  getCurrentUser,
  getInterviews,
  getJobReports,
  getJobs,
  getUsers,
  getVerifications,
  saveCompanies,
  saveJobReports,
  saveJobs,
  saveUsers,
  saveVerifications
} from '../utils/storage.js';

type AdminTab = 'jobs' | 'users' | 'companies' | 'reports';
let activeTab: AdminTab = 'jobs';

if (enforceRoleGuard('admin')) {
  initNavbar('dashboard');
  setupTabs();
  getEl<HTMLSelectElement>('analytics-date-filter')?.addEventListener('change', renderAdminDashboard);
  renderAdminDashboard();
}

function setupTabs(): void {
  const tabJobs = getEl<HTMLButtonElement>('tab-jobs');
  const tabUsers = getEl<HTMLButtonElement>('tab-users');
  const tabCompanies = getEl<HTMLButtonElement>('tab-companies');
  const tabReports = getEl<HTMLButtonElement>('tab-reports');

  const setActive = (tab: AdminTab, activeBtn: HTMLButtonElement | null): void => {
    activeTab = tab;
    [tabJobs, tabUsers, tabCompanies, tabReports].forEach((b) => b?.classList.remove('active'));
    activeBtn?.classList.add('active');
    renderAdminDashboard();
  };

  tabJobs?.addEventListener('click', () => setActive('jobs', tabJobs));
  tabUsers?.addEventListener('click', () => setActive('users', tabUsers));
  tabCompanies?.addEventListener('click', () => setActive('companies', tabCompanies));
  tabReports?.addEventListener('click', () => setActive('reports', tabReports));
}

function isWithinDays(dateStr: string | undefined, daysStr: string): boolean {
  if (daysStr === 'all' || !dateStr) return true;
  const days = Number(daysStr);
  const parsed = Date.parse(dateStr);
  if (Number.isNaN(parsed)) return true;
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return parsed >= cutoff;
}

function renderAdminDashboard(): void {
  const currentUser = getCurrentUser();
  const dateFilter = getEl<HTMLSelectElement>('analytics-date-filter')?.value ?? 'all';

  const jobs = getJobs();
  const users = getUsers();
  const companies = getCompanies();
  const apps = getApplications();
  const interviews = getInterviews();
  const reports = getJobReports();
  const verifications = getVerifications();

  const filteredUsers = users.filter((u) => isWithinDays(u.createdAt, dateFilter));
  const filteredJobs = jobs.filter((j) => isWithinDays(j.createdAt, dateFilter));
  const filteredApps = apps.filter((a) => isWithinDays(a.appliedDate, dateFilter));

  const pendingVerifications = verifications.filter((v) => v.status === 'Pending').length;
  const pendingReports = reports.filter((r) => r.status === 'Pending' || r.status === 'Open').length;

  const statsEl = getEl<HTMLElement>('admin-stats');
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="stat-card"><div class="stat-label">Registered Users</div><div class="stat-value">${filteredUsers.length}</div><div class="text-muted" style="font-size:0.8rem;">${filteredUsers.filter((u) => u.role === 'candidate').length} Candidates &middot; ${filteredUsers.filter((u) => u.role === 'employer').length} Employers</div></div>
      <div class="stat-card"><div class="stat-label">Jobs (Active / Closed)</div><div class="stat-value">${filteredJobs.filter((j) => j.status === 'Active').length} / ${filteredJobs.filter((j) => j.status === 'Closed').length}</div><div class="text-muted" style="font-size:0.8rem;">${companies.length} Companies</div></div>
      <div class="stat-card"><div class="stat-label">Applications &amp; Hires</div><div class="stat-value">${filteredApps.length}</div><div class="text-muted" style="font-size:0.8rem;">${filteredApps.filter((a) => a.status === 'Hired').length} Hired &middot; ${interviews.length} Interviews</div></div>
      <div class="stat-card"><div class="stat-label">Pending Reviews</div><div class="stat-value">${pendingVerifications + pendingReports}</div><div class="text-muted" style="font-size:0.8rem;">${pendingVerifications} Verifications &middot; ${pendingReports} Reports</div></div>
    `;
  }

  const breakdownEl = getEl<HTMLElement>('admin-analytics-breakdown');
  if (breakdownEl) {
    const statusCounts: Record<string, number> = {};
    filteredApps.forEach((a) => {
      statusCounts[a.status] = (statusCounts[a.status] || 0) + 1;
    });
    const companyCounts: Record<string, number> = {};
    filteredJobs.forEach((j) => {
      companyCounts[j.company] = (companyCounts[j.company] || 0) + 1;
    });
    const topCompanies = Object.entries(companyCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);

    breakdownEl.innerHTML = `
      <div class="card">
        <h3 style="font-size:1rem; font-weight:600; color:var(--navy); margin-bottom:0.75rem;">Application Status Distribution</h3>
        ${
          Object.keys(statusCounts).length === 0
            ? '<p class="text-muted">No applications in selected period.</p>'
            : Object.entries(statusCounts)
                .map(
                  ([status, count]) =>
                    `<div style="display:flex; justify-content:space-between; padding:0.35rem 0; border-bottom:1px solid var(--border);"><span>${escapeHtml(status)}</span><strong>${count}</strong></div>`
                )
                .join('')
        }
      </div>
      <div class="card">
        <h3 style="font-size:1rem; font-weight:600; color:var(--navy); margin-bottom:0.75rem;">Most Active Companies</h3>
        ${
          topCompanies.length === 0
            ? '<p class="text-muted">No job postings in selected period.</p>'
            : topCompanies
                .map(
                  ([comp, count]) =>
                    `<div style="display:flex; justify-content:space-between; padding:0.35rem 0; border-bottom:1px solid var(--border);"><span>${escapeHtml(comp)}</span><strong>${count} jobs</strong></div>`
                )
                .join('')
        }
      </div>
    `;
  }

  const controlsEl = getEl<HTMLElement>('admin-controls-bar');
  const container = getEl<HTMLElement>('admin-table-container');
  if (!container || !controlsEl) return;

  if (activeTab === 'jobs') {
    controlsEl.innerHTML = `<input type="text" id="admin-job-search" class="form-control" style="max-width:340px;" placeholder="Search jobs by title or company..." />`;
    const renderJobsTable = (query = ''): void => {
      const q = query.trim().toLowerCase();
      const list = jobs.filter(
        (j) => !q || j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q)
      );
      container.innerHTML = `
        <table class="data-table">
          <thead><tr><th>Title</th><th>Company</th><th>Approval</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${list
              .map(
                (job) => `
              <tr>
                <td style="font-weight:600;">${escapeHtml(job.title)}</td>
                <td>${escapeHtml(job.company)}</td>
                <td><span class="badge badge-navy">${escapeHtml(job.approvalStatus ?? 'Approved')}</span></td>
                <td><span class="badge ${job.status === 'Active' ? 'badge-success' : 'badge-gray'}">${escapeHtml(job.status)}</span></td>
                <td style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                  <button type="button" class="btn btn-secondary btn-sm toggle-job-btn" data-id="${escapeHtml(job.id)}">${job.status === 'Active' ? 'Close' : 'Reopen'}</button>
                  <button type="button" class="btn btn-danger btn-sm del-job-btn" data-id="${escapeHtml(job.id)}">Delete</button>
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      `;
      container.querySelectorAll<HTMLButtonElement>('.toggle-job-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          saveJobs(
            getJobs().map((j) =>
              j.id === btn.dataset.id
                ? { ...j, status: j.status === 'Active' ? ('Closed' as const) : ('Active' as const) }
                : j
            )
          );
          renderAdminDashboard();
        });
      });
      container.querySelectorAll<HTMLButtonElement>('.del-job-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          saveJobs(getJobs().filter((j) => j.id !== btn.dataset.id));
          renderAdminDashboard();
        });
      });
    };
    renderJobsTable();
    getEl<HTMLInputElement>('admin-job-search')?.addEventListener('input', (e) => {
      renderJobsTable((e.target as HTMLInputElement).value);
    });
  } else if (activeTab === 'users') {
    controlsEl.innerHTML = `
      <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
        <input type="text" id="admin-user-search" class="form-control" style="max-width:280px;" placeholder="Search by name or email..." />
        <select id="admin-user-role" class="form-control" style="width:auto;">
          <option value="">All Roles</option>
          <option value="candidate">Candidate</option>
          <option value="employer">Employer</option>
          <option value="admin">Admin</option>
        </select>
      </div>
    `;
    const renderUsersTable = (): void => {
      const q = (getEl<HTMLInputElement>('admin-user-search')?.value ?? '').trim().toLowerCase();
      const role = getEl<HTMLSelectElement>('admin-user-role')?.value ?? '';
      const list = users.filter(
        (u) =>
          (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) &&
          (!role || u.role === role)
      );
      container.innerHTML = `
        <table class="data-table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Registered</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${list
              .map(
                (u) => `
              <tr>
                <td style="font-weight:600;">${escapeHtml(u.name)}</td>
                <td>${escapeHtml(u.email)}</td>
                <td><span class="badge badge-navy">${escapeHtml(u.role)}</span></td>
                <td>${escapeHtml(u.createdAt)}</td>
                <td><span class="badge ${u.status === 'Active' ? 'badge-success' : 'badge-danger'}">${escapeHtml(u.status)}</span></td>
                <td>
                  ${
                    currentUser?.id === u.id
                      ? '<span class="text-muted" style="font-size:0.82rem;">Current Admin</span>'
                      : `<button type="button" class="btn btn-secondary btn-sm toggle-user-btn" data-id="${escapeHtml(u.id)}">${u.status === 'Active' ? 'Suspend' : 'Activate'}</button>`
                  }
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      `;
      container.querySelectorAll<HTMLButtonElement>('.toggle-user-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          saveUsers(
            getUsers().map((u) =>
              u.id === btn.dataset.id && u.id !== currentUser?.id
                ? { ...u, status: u.status === 'Active' ? ('Suspended' as const) : ('Active' as const) }
                : u
            )
          );
          renderAdminDashboard();
        });
      });
    };
    renderUsersTable();
    getEl<HTMLInputElement>('admin-user-search')?.addEventListener('input', renderUsersTable);
    getEl<HTMLSelectElement>('admin-user-role')?.addEventListener('change', renderUsersTable);
  } else if (activeTab === 'companies') {
    controlsEl.innerHTML = '';
    container.innerHTML = `
      <table class="data-table">
        <thead><tr><th>Company</th><th>Industry &amp; Location</th><th>Website</th><th>Verified</th><th>Actions</th></tr></thead>
        <tbody>
          ${companies
            .map(
              (c) => `
            <tr>
              <td style="font-weight:600;">${escapeHtml(c.name)}</td>
              <td>${escapeHtml(c.industry)} &middot; ${escapeHtml(c.location)}</td>
              <td>${escapeHtml(c.website ?? 'N/A')}</td>
              <td><span class="badge ${c.verified ? 'badge-success' : 'badge-warning'}">${c.verified ? 'Verified' : 'Pending'}</span></td>
              <td style="display:flex; gap:0.4rem;">
                <button type="button" class="btn btn-primary btn-sm verify-comp-btn" data-id="${escapeHtml(c.id)}">${c.verified ? 'Revoke' : 'Approve'}</button>
                <button type="button" class="btn btn-danger btn-sm reject-comp-btn" data-id="${escapeHtml(c.id)}">Reject</button>
              </td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    `;
    container.querySelectorAll<HTMLButtonElement>('.verify-comp-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const comp = companies.find((c) => c.id === btn.dataset.id);
        if (!comp) return;
        const nextVerified = !comp.verified;
        saveCompanies(companies.map((c) => (c.id === comp.id ? { ...c, verified: nextVerified } : c)));
        const vers = getVerifications();
        const today = new Date().toISOString().split('T')[0];
        vers.unshift({
          id: `ver-${Date.now()}`,
          companyId: comp.id,
          companyName: comp.name,
          employerId: comp.employerId ?? 'usr-emp-1',
          registrationNumber: `REG-${comp.id}`,
          status: nextVerified ? 'Approved' : 'Pending',
          submittedAt: today
        });
        saveVerifications(vers);
        renderAdminDashboard();
      });
    });
    container.querySelectorAll<HTMLButtonElement>('.reject-comp-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const reason = window.prompt('Enter rejection reason:') ?? 'Incomplete details';
        const comp = companies.find((c) => c.id === btn.dataset.id);
        if (!comp) return;
        saveCompanies(companies.map((c) => (c.id === comp.id ? { ...c, verified: false } : c)));
        const vers = getVerifications();
        vers.unshift({
          id: `ver-${Date.now()}`,
          companyId: comp.id,
          companyName: comp.name,
          employerId: comp.employerId ?? 'usr-emp-1',
          registrationNumber: `REG-${comp.id}`,
          status: 'Rejected',
          rejectionReason: reason,
          submittedAt: new Date().toISOString().split('T')[0]
        });
        saveVerifications(vers);
        renderAdminDashboard();
      });
    });
  } else {
    controlsEl.innerHTML = `
      <select id="admin-report-status" class="form-control" style="width:auto;">
        <option value="">All Report Statuses</option>
        <option value="Pending">Pending</option>
        <option value="Under Review">Under Review</option>
        <option value="Resolved">Resolved</option>
        <option value="Dismissed">Dismissed</option>
      </select>
    `;
    const renderReportsTable = (): void => {
      const statusFilter = getEl<HTMLSelectElement>('admin-report-status')?.value ?? '';
      const list = reports.filter((r) => !statusFilter || r.status === statusFilter);
      container.innerHTML =
        list.length === 0
          ? `<div style="padding:2rem; text-align:center;" class="text-muted">No job reports found.</div>`
          : `
        <table class="data-table">
          <thead><tr><th>Job Title</th><th>Reason &amp; Details</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${list
              .map(
                (r) => `
              <tr>
                <td style="font-weight:600;">${escapeHtml(r.jobTitle)}</td>
                <td><strong>${escapeHtml(r.reason)}</strong><br/><span class="text-muted" style="font-size:0.82rem;">${escapeHtml(r.details)}</span></td>
                <td>${escapeHtml(r.createdAt)}</td>
                <td><span class="badge badge-warning">${escapeHtml(r.status)}</span></td>
                <td style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                  <button type="button" class="btn btn-secondary btn-sm rep-review-btn" data-id="${escapeHtml(r.id)}">Under Review</button>
                  <button type="button" class="btn btn-primary btn-sm rep-resolve-btn" data-id="${escapeHtml(r.id)}">Resolve</button>
                  <button type="button" class="btn btn-secondary btn-sm rep-dismiss-btn" data-id="${escapeHtml(r.id)}">Dismiss</button>
                  <button type="button" class="btn btn-danger btn-sm rep-close-job-btn" data-job="${escapeHtml(r.jobId)}" data-id="${escapeHtml(r.id)}">Close Job</button>
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      `;
      const updateReportStatus = (id: string, status: 'Under Review' | 'Resolved' | 'Dismissed'): void => {
        saveJobReports(getJobReports().map((r) => (r.id === id ? { ...r, status } : r)));
        renderAdminDashboard();
      };
      container.querySelectorAll<HTMLButtonElement>('.rep-review-btn').forEach((b) =>
        b.addEventListener('click', () => b.dataset.id && updateReportStatus(b.dataset.id, 'Under Review'))
      );
      container.querySelectorAll<HTMLButtonElement>('.rep-resolve-btn').forEach((b) =>
        b.addEventListener('click', () => b.dataset.id && updateReportStatus(b.dataset.id, 'Resolved'))
      );
      container.querySelectorAll<HTMLButtonElement>('.rep-dismiss-btn').forEach((b) =>
        b.addEventListener('click', () => b.dataset.id && updateReportStatus(b.dataset.id, 'Dismissed'))
      );
      container.querySelectorAll<HTMLButtonElement>('.rep-close-job-btn').forEach((b) =>
        b.addEventListener('click', () => {
          saveJobs(
            getJobs().map((j) => (j.id === b.dataset.job ? { ...j, status: 'Closed' as const } : j))
          );
          if (b.dataset.id) updateReportStatus(b.dataset.id, 'Resolved');
        })
      );
    };
    renderReportsTable();
    getEl<HTMLSelectElement>('admin-report-status')?.addEventListener('change', renderReportsTable);
  }
}
