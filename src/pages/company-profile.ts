import { initNavbar } from '../components/navbar.js';
import { escapeHtml, getEl, getQueryParam } from '../utils/dom.js';
import { getCompanies, getJobs } from '../utils/storage.js';

initNavbar('jobs');

const companyId = getQueryParam('id');
const companyName = getQueryParam('name');

const companies = getCompanies();
const company = companies.find(
  (c) => (companyId && c.id === companyId) || (companyName && c.name.toLowerCase() === companyName.toLowerCase())
);

const headerEl = getEl<HTMLElement>('public-company-header');
const jobsEl = getEl<HTMLElement>('public-company-jobs');

if (!company && headerEl) {
  headerEl.innerHTML = `
    <div class="card">
      <h2>Company Not Found</h2>
      <p class="text-muted" style="margin:0.75rem 0 1.25rem;">The requested company profile could not be found.</p>
      <a href="jobs.html" class="btn btn-primary">Browse Jobs</a>
    </div>
  `;
} else if (company && headerEl) {
  headerEl.innerHTML = `
    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem; margin-bottom:1rem;">
        <div>
          <h1 style="font-size:1.75rem; font-weight:700; color:var(--navy);">${escapeHtml(company.name)}</h1>
          <p class="text-muted">${escapeHtml(company.industry)} &middot; ${escapeHtml(company.location)}</p>
        </div>
        <span class="badge ${company.verified ? 'badge-success' : 'badge-gray'}">
          ${company.verified ? 'Verified Employer' : 'Unverified'}
        </span>
      </div>
      <p style="margin-bottom:1.25rem;">${escapeHtml(company.description)}</p>
      <div class="job-meta" style="margin:0; padding-top:1rem; border-top:1px solid var(--border);">
        <span>Size: ${escapeHtml(company.size)}</span>
        ${company.foundedYear ? `<span>Founded: ${escapeHtml(company.foundedYear)}</span>` : ''}
        ${company.website ? `<span>Website: <a href="${escapeHtml(company.website)}" target="_blank" rel="noopener" style="color:var(--blue);">${escapeHtml(company.website)}</a></span>` : ''}
        ${company.contactEmail ? `<span>Contact: ${escapeHtml(company.contactEmail)}</span>` : ''}
      </div>
    </div>
  `;

  if (jobsEl) {
    const companyJobs = getJobs().filter(
      (j) => j.status === 'Active' && j.company.toLowerCase() === company.name.toLowerCase()
    );

    if (companyJobs.length === 0) {
      jobsEl.innerHTML = `
        <div class="card" style="text-align:center; padding:2.5rem;">
          <p class="text-muted">No active job openings at this time.</p>
        </div>
      `;
    } else {
      jobsEl.innerHTML = companyJobs
        .map(
          (job) => `
          <article class="card card-hover">
            <div class="job-card-header">
              <div>
                <h3 class="job-title">${escapeHtml(job.title)}</h3>
                <p class="job-company">${escapeHtml(job.location)} &middot; ${escapeHtml(job.experience)}</p>
              </div>
              <span class="badge badge-navy">${escapeHtml(job.type)}</span>
            </div>
            <div class="job-card-footer">
              <span class="text-muted">${escapeHtml(job.salary)}</span>
              <a href="job-details.html?id=${encodeURIComponent(job.id)}" class="btn btn-primary btn-sm">View Details</a>
            </div>
          </article>
        `
        )
        .join('');
    }
  }
}
