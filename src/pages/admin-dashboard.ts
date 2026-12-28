import { initNavbar } from '../components/navbar.js';
import { enforceRoleGuard, escapeHtml, getEl } from '../utils/dom.js';
import {
  getCompanies,
  getJobs,
  getUsers,
  saveCompanies,
  saveJobs,
  saveUsers
} from '../utils/storage.js';

type AdminTab = 'jobs' | 'users' | 'companies';
let activeTab: AdminTab = 'jobs';

if (enforceRoleGuard('admin')) {
  initNavbar('dashboard');
  setupTabs();
  renderAdminDashboard();
}

function setupTabs(): void {
  const tabJobs = getEl<HTMLButtonElement>('tab-jobs');
  const tabUsers = getEl<HTMLButtonElement>('tab-users');
  const tabCompanies = getEl<HTMLButtonElement>('tab-companies');

  const setActive = (tab: AdminTab, activeBtn: HTMLButtonElement | null): void => {
    activeTab = tab;
    [tabJobs, tabUsers, tabCompanies].forEach((b) => b?.classList.remove('active'));
    activeBtn?.classList.add('active');
    renderAdminDashboard();
  };

  tabJobs?.addEventListener('click', () => setActive('jobs', tabJobs));
  tabUsers?.addEventListener('click', () => setActive('users', tabUsers));
  tabCompanies?.addEventListener('click', () => setActive('companies', tabCompanies));
}

function renderAdminDashboard(): void {
  const jobs = getJobs();
  const users = getUsers();
  const companies = getCompanies();

  const statsEl = getEl<HTMLElement>('admin-stats');
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="stat-card"><div class="stat-label">Total Jobs</div><div class="stat-value">${jobs.length}</div></div>
      <div class="stat-card"><div class="stat-label">Registered Users</div><div class="stat-value">${users.length}</div></div>
      <div class="stat-card"><div class="stat-label">Companies</div><div class="stat-value">${companies.length}</div></div>
      <div class="stat-card"><div class="stat-label">Verified Companies</div><div class="stat-value">${companies.filter((c) => c.verified).length}</div></div>
    `;
  }

  const container = getEl<HTMLElement>('admin-table-container');
  if (!container) return;

  if (activeTab === 'jobs') {
    container.innerHTML = `
      <table class="data-table">
        <thead><tr><th>Title</th><th>Company</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          ${jobs
            .map(
              (job) => `
            <tr>
              <td style="font-weight:600;">${escapeHtml(job.title)}</td>
              <td>${escapeHtml(job.company)}</td>
              <td>${escapeHtml(job.type)}</td>
              <td><span class="badge ${job.status === 'Active' ? 'badge-success' : 'badge-gray'}">${escapeHtml(job.status)}</span></td>
              <td style="display:flex; gap:0.5rem;">
                <button type="button" class="btn btn-secondary btn-sm toggle-job-btn" data-id="${escapeHtml(job.id)}">
                  ${job.status === 'Active' ? 'Close' : 'Reopen'}
                </button>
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
        const updated = getJobs().map((j) =>
          j.id === btn.dataset.id
            ? { ...j, status: j.status === 'Active' ? ('Closed' as const) : ('Active' as const) }
            : j
        );
        saveJobs(updated);
        renderAdminDashboard();
      });
    });

    container.querySelectorAll<HTMLButtonElement>('.del-job-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        saveJobs(getJobs().filter((j) => j.id !== btn.dataset.id));
        renderAdminDashboard();
      });
    });
  } else if (activeTab === 'users') {
    container.innerHTML = `
      <table class="data-table">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          ${users
            .map(
              (u) => `
            <tr>
              <td style="font-weight:600;">${escapeHtml(u.name)}</td>
              <td>${escapeHtml(u.email)}</td>
              <td><span class="badge badge-navy">${escapeHtml(u.role)}</span></td>
              <td><span class="badge ${u.status === 'Active' ? 'badge-success' : 'badge-danger'}">${escapeHtml(u.status)}</span></td>
              <td>
                <button type="button" class="btn btn-secondary btn-sm toggle-user-btn" data-id="${escapeHtml(u.id)}">
                  ${u.status === 'Active' ? 'Suspend' : 'Activate'}
                </button>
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
        const updated = getUsers().map((u) =>
          u.id === btn.dataset.id
            ? { ...u, status: u.status === 'Active' ? ('Suspended' as const) : ('Active' as const) }
            : u
        );
        saveUsers(updated);
        renderAdminDashboard();
      });
    });
  } else {
    container.innerHTML = `
      <table class="data-table">
        <thead><tr><th>Company</th><th>Industry</th><th>Location</th><th>Verified</th><th>Action</th></tr></thead>
        <tbody>
          ${companies
            .map(
              (c) => `
            <tr>
              <td style="font-weight:600;">${escapeHtml(c.name)}</td>
              <td>${escapeHtml(c.industry)}</td>
              <td>${escapeHtml(c.location)}</td>
              <td><span class="badge ${c.verified ? 'badge-success' : 'badge-warning'}">${c.verified ? 'Verified' : 'Pending'}</span></td>
              <td>
                <button type="button" class="btn btn-secondary btn-sm toggle-comp-btn" data-id="${escapeHtml(c.id)}">
                  ${c.verified ? 'Unverify' : 'Verify'}
                </button>
              </td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    `;

    container.querySelectorAll<HTMLButtonElement>('.toggle-comp-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const updated = getCompanies().map((c) =>
          c.id === btn.dataset.id ? { ...c, verified: !c.verified } : c
        );
        saveCompanies(updated);
        renderAdminDashboard();
      });
    });
  }
}
