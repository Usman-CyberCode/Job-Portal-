import { initNavbar } from '../components/navbar.js';
import { INITIAL_CATEGORIES } from '../data/mockData.js';
import { escapeHtml, getEl } from '../utils/dom.js';
import { getCompanies, getJobs, getSavedJobIds, toggleSavedJobId } from '../utils/storage.js';

initNavbar('home');

const searchForm = getEl<HTMLFormElement>('hero-search-form');
const keywordInput = getEl<HTMLInputElement>('hero-keyword');
const locationInput = getEl<HTMLInputElement>('hero-location');

searchForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const params = new URLSearchParams();
  const keyword = keywordInput?.value.trim() ?? '';
  const location = locationInput?.value.trim() ?? '';
  if (keyword) params.set('keyword', keyword);
  if (location) params.set('location', location);
  window.location.href = `jobs.html?${params.toString()}`;
});

const featuredGrid = getEl<HTMLElement>('featured-jobs-grid');
if (featuredGrid) {
  const featuredJobs = getJobs()
    .filter((job) => job.featured && job.status === 'Active')
    .slice(0, 6);

  featuredGrid.innerHTML = featuredJobs
    .map(
      (job) => `
      <article class="card card-hover">
        <div class="job-card-header">
          <div>
            <h3 class="job-title">${escapeHtml(job.title)}</h3>
            <p class="job-company">${escapeHtml(job.company)}</p>
          </div>
          <span class="badge badge-navy">${escapeHtml(job.type)}</span>
        </div>
        <div class="job-meta">
          <span>${escapeHtml(job.location)}</span>
          <span>${escapeHtml(job.experience)}</span>
          <span>${escapeHtml(job.salary)}</span>
        </div>
        <div class="job-card-footer">
          <span class="text-muted" style="font-size:0.82rem;">${escapeHtml(job.postedDate)}</span>
          <div style="display:flex; gap:0.5rem;">
            <button type="button" class="btn btn-secondary btn-sm save-card-btn" data-id="${escapeHtml(job.id)}">
              ${getSavedJobIds().includes(job.id) ? 'Saved' : 'Save'}
            </button>
            <a href="job-details.html?id=${encodeURIComponent(job.id)}" class="btn btn-outline-navy btn-sm">View Details</a>
          </div>
        </div>
      </article>
    `
    )
    .join('');

  featuredGrid.querySelectorAll<HTMLButtonElement>('.save-card-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      if (!id) return;
      const saved = toggleSavedJobId(id);
      btn.textContent = saved ? 'Saved' : 'Save';
    });
  });
}

const categoriesGrid = getEl<HTMLElement>('categories-grid');
if (categoriesGrid) {
  categoriesGrid.innerHTML = INITIAL_CATEGORIES.map(
    (cat) => `
    <a href="jobs.html?category=${encodeURIComponent(cat.name)}" class="category-card">
      <span class="category-name">${escapeHtml(cat.name)}</span>
      <span class="category-count">${cat.jobCount} open positions</span>
    </a>
  `
  ).join('');
}

const companiesGrid = getEl<HTMLElement>('companies-grid');
if (companiesGrid) {
  const companies = getCompanies().slice(0, 4);
  companiesGrid.innerHTML = companies
    .map(
      (comp) => `
      <div class="card card-hover">
        <div style="margin-bottom:0.75rem;">
          <h3 class="job-title" style="font-size:1.05rem;">${escapeHtml(comp.name)}</h3>
          <p class="text-muted" style="font-size:0.85rem;">${escapeHtml(comp.industry)}</p>
        </div>
        <p class="text-muted" style="font-size:0.88rem; margin-bottom:1rem;">${escapeHtml(comp.description)}</p>
        <div class="job-card-footer">
          <span class="badge badge-gray">${escapeHtml(comp.location)}</span>
          <a href="jobs.html?keyword=${encodeURIComponent(comp.name)}" class="btn btn-secondary btn-sm">${comp.openPositions} Jobs</a>
        </div>
      </div>
    `
    )
    .join('');
}
