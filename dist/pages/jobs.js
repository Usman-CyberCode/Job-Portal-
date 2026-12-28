import { initNavbar } from '../components/navbar.js';
import { INITIAL_CATEGORIES } from '../data/mockData.js';
import { escapeHtml, getEl, getQueryParam } from '../utils/dom.js';
import { getJobs } from '../utils/storage.js';
initNavbar('jobs');
const keywordInput = getEl('filter-keyword');
const locationInput = getEl('filter-location');
const categorySelect = getEl('filter-category');
const typeSelect = getEl('filter-type');
const experienceSelect = getEl('filter-experience');
const resetBtn = getEl('reset-filters-btn');
const jobsList = getEl('jobs-list');
const jobsCount = getEl('jobs-count');
if (categorySelect) {
    INITIAL_CATEGORIES.forEach((cat) => {
        const opt = document.createElement('option');
        opt.value = cat.name;
        opt.textContent = cat.name;
        categorySelect.appendChild(opt);
    });
}
// Pre-fill from URL query parameters
if (keywordInput)
    keywordInput.value = getQueryParam('keyword');
if (locationInput)
    locationInput.value = getQueryParam('location');
if (categorySelect)
    categorySelect.value = getQueryParam('category');
function renderJobs() {
    const keyword = (keywordInput?.value ?? '').trim().toLowerCase();
    const location = (locationInput?.value ?? '').trim().toLowerCase();
    const category = categorySelect?.value ?? '';
    const type = typeSelect?.value ?? '';
    const experience = experienceSelect?.value ?? '';
    const filtered = getJobs().filter((job) => {
        if (job.status !== 'Active')
            return false;
        const matchesKeyword = !keyword ||
            job.title.toLowerCase().includes(keyword) ||
            job.company.toLowerCase().includes(keyword) ||
            job.description.toLowerCase().includes(keyword);
        const matchesLocation = !location || job.location.toLowerCase().includes(location);
        const matchesCategory = !category || job.category === category;
        const matchesType = !type || job.type === type;
        const matchesExp = !experience || job.experience === experience;
        return matchesKeyword && matchesLocation && matchesCategory && matchesType && matchesExp;
    });
    if (jobsCount) {
        jobsCount.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? 'job' : 'jobs'}`;
    }
    if (!jobsList)
        return;
    if (filtered.length === 0) {
        jobsList.innerHTML = `
      <div class="card" style="text-align:center; padding:3rem;">
        <h3 style="margin-bottom:0.5rem;">No matching jobs found</h3>
        <p class="text-muted">Try adjusting your search keywords or clearing some filters.</p>
      </div>
    `;
        return;
    }
    jobsList.innerHTML = filtered
        .map((job) => `
      <article class="card card-hover animate-fade-in">
        <div class="job-card-header">
          <div style="display:flex; gap:1rem; align-items:center;">
            <div class="company-avatar">${escapeHtml(job.companyLogo)}</div>
            <div>
              <h3 class="job-title">${escapeHtml(job.title)}</h3>
              <p class="job-company">${escapeHtml(job.company)} • ${escapeHtml(job.category)}</p>
            </div>
          </div>
          <span class="badge badge-navy">${escapeHtml(job.type)}</span>
        </div>
        <p class="text-muted" style="font-size:0.92rem; margin-bottom:0.85rem;">${escapeHtml(job.description)}</p>
        <div class="job-meta">
          <span>📍 ${escapeHtml(job.location)}</span>
          <span>💼 ${escapeHtml(job.experience)}</span>
          <span>💰 ${escapeHtml(job.salary)}</span>
          <span>🕒 ${escapeHtml(job.postedDate)}</span>
        </div>
        <div class="job-card-footer">
          <span class="badge badge-gray">${escapeHtml(job.category)}</span>
          <a href="job-details.html?id=${encodeURIComponent(job.id)}" class="btn btn-primary btn-sm">View &amp; Apply</a>
        </div>
      </article>
    `)
        .join('');
}
[keywordInput, locationInput].forEach((el) => el?.addEventListener('input', renderJobs));
[categorySelect, typeSelect, experienceSelect].forEach((el) => el?.addEventListener('change', renderJobs));
resetBtn?.addEventListener('click', () => {
    if (keywordInput)
        keywordInput.value = '';
    if (locationInput)
        locationInput.value = '';
    if (categorySelect)
        categorySelect.value = '';
    if (typeSelect)
        typeSelect.value = '';
    if (experienceSelect)
        experienceSelect.value = '';
    renderJobs();
});
renderJobs();
