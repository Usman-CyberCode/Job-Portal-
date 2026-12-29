import { initNavbar } from '../components/navbar.js';
import { INITIAL_CATEGORIES } from '../data/mockData.js';
import { escapeHtml, getEl, getQueryParam } from '../utils/dom.js';
import { getCompareJobIds, getJobs, getSavedJobIds, toggleCompareJobId, toggleSavedJobId } from '../utils/storage.js';
initNavbar('jobs');
const keywordInput = getEl('filter-keyword');
const locationInput = getEl('filter-location');
const companyInput = getEl('filter-company');
const categorySelect = getEl('filter-category');
const typeSelect = getEl('filter-type');
const workModeSelect = getEl('filter-workmode');
const experienceSelect = getEl('filter-experience');
const minSalaryInput = getEl('filter-min-salary');
const maxSalaryInput = getEl('filter-max-salary');
const dateSelect = getEl('filter-date');
const sortSelect = getEl('sort-jobs');
const resetBtn = getEl('reset-filters-btn');
const jobsList = getEl('jobs-list');
const jobsCount = getEl('jobs-count');
const paginationEl = getEl('jobs-pagination');
const PAGE_SIZE = 4;
let currentPage = 1;
if (categorySelect) {
    INITIAL_CATEGORIES.forEach((cat) => {
        const opt = document.createElement('option');
        opt.value = cat.name;
        opt.textContent = cat.name;
        categorySelect.appendChild(opt);
    });
}
if (keywordInput)
    keywordInput.value = getQueryParam('keyword');
if (locationInput)
    locationInput.value = getQueryParam('location');
if (categorySelect)
    categorySelect.value = getQueryParam('category');
function parseSalaryRange(job) {
    if (typeof job.salaryMin === 'number' && typeof job.salaryMax === 'number') {
        return { min: job.salaryMin, max: job.salaryMax };
    }
    const nums = job.salary.match(/\d[\d,]*/g)?.map((n) => Number(n.replace(/,/g, ''))) ?? [0];
    return { min: nums[0] ?? 0, max: nums[1] ?? nums[0] ?? 0 };
}
function getWorkMode(job) {
    if (job.workMode)
        return job.workMode;
    if (job.type === 'Remote' || job.location.toLowerCase().includes('remote'))
        return 'Remote';
    return 'Onsite';
}
function matchesDateFilter(postedDate, filter) {
    if (!filter)
        return true;
    const lower = postedDate.toLowerCase();
    if (filter === 'recent') {
        return lower.includes('just now') || lower.includes('1 day') || lower.includes('2 day') || lower.includes('3 day');
    }
    if (filter === 'week') {
        return !lower.includes('month');
    }
    return true;
}
function renderJobs() {
    const keyword = (keywordInput?.value ?? '').trim().toLowerCase();
    const location = (locationInput?.value ?? '').trim().toLowerCase();
    const company = (companyInput?.value ?? '').trim().toLowerCase();
    const category = categorySelect?.value ?? '';
    const type = typeSelect?.value ?? '';
    const workMode = workModeSelect?.value ?? '';
    const experience = experienceSelect?.value ?? '';
    const minSal = Number(minSalaryInput?.value || '0');
    const maxSal = Number(maxSalaryInput?.value || '0');
    const dateFilter = dateSelect?.value ?? '';
    const sortBy = sortSelect?.value ?? 'newest';
    let filtered = getJobs().filter((job) => {
        if (job.status !== 'Active')
            return false;
        const matchesKeyword = !keyword ||
            job.title.toLowerCase().includes(keyword) ||
            job.company.toLowerCase().includes(keyword) ||
            job.description.toLowerCase().includes(keyword);
        const matchesLocation = !location || job.location.toLowerCase().includes(location);
        const matchesCompany = !company || job.company.toLowerCase().includes(company);
        const matchesCategory = !category || job.category === category;
        const matchesType = !type || job.type === type;
        const matchesWorkMode = !workMode || getWorkMode(job) === workMode;
        const matchesExp = !experience || job.experience === experience;
        const sal = parseSalaryRange(job);
        const matchesMinSal = !minSal || sal.max >= minSal;
        const matchesMaxSal = !maxSal || sal.min <= maxSal;
        const matchesDate = matchesDateFilter(job.postedDate, dateFilter);
        return (matchesKeyword &&
            matchesLocation &&
            matchesCompany &&
            matchesCategory &&
            matchesType &&
            matchesWorkMode &&
            matchesExp &&
            matchesMinSal &&
            matchesMaxSal &&
            matchesDate);
    });
    if (sortBy === 'oldest') {
        filtered = [...filtered].reverse();
    }
    else if (sortBy === 'salary-desc') {
        filtered = [...filtered].sort((a, b) => parseSalaryRange(b).max - parseSalaryRange(a).max);
    }
    else if (sortBy === 'salary-asc') {
        filtered = [...filtered].sort((a, b) => parseSalaryRange(a).min - parseSalaryRange(b).min);
    }
    else if (sortBy === 'title') {
        filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    }
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (currentPage > totalPages)
        currentPage = totalPages;
    const start = (currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(start, start + PAGE_SIZE);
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
        if (paginationEl)
            paginationEl.innerHTML = '';
        return;
    }
    jobsList.innerHTML = pageItems
        .map((job) => `
      <article class="card card-hover">
        <div class="job-card-header">
          <div>
            <h3 class="job-title">${escapeHtml(job.title)}</h3>
            <p class="job-company">${escapeHtml(job.company)} &middot; ${escapeHtml(job.category)}</p>
          </div>
          <span class="badge badge-navy">${escapeHtml(job.type)}</span>
        </div>
        <p class="text-muted" style="font-size:0.92rem; margin-bottom:0.85rem;">${escapeHtml(job.description)}</p>
        <div class="job-meta">
          <span>${escapeHtml(job.location)}</span>
          <span>${escapeHtml(getWorkMode(job))}</span>
          <span>${escapeHtml(job.experience)}</span>
          <span>${escapeHtml(job.salary)}</span>
          <span>${escapeHtml(job.postedDate)}</span>
        </div>
        <div class="job-card-footer">
          <span class="badge badge-gray">${escapeHtml(job.category)}</span>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm compare-card-btn" data-id="${escapeHtml(job.id)}">
              ${getCompareJobIds().includes(job.id) ? 'Comparing' : 'Compare'}
            </button>
            <button type="button" class="btn btn-secondary btn-sm save-card-btn" data-id="${escapeHtml(job.id)}">
              ${getSavedJobIds().includes(job.id) ? 'Saved' : 'Save Job'}
            </button>
            <a href="job-details.html?id=${encodeURIComponent(job.id)}" class="btn btn-primary btn-sm">View Details</a>
          </div>
        </div>
      </article>
    `)
        .join('');
    jobsList.querySelectorAll('.compare-card-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            if (!id)
                return;
            const res = toggleCompareJobId(id);
            if (res.limitReached) {
                window.alert('You can compare up to 3 jobs at a time. Remove one on the Compare page first.');
                return;
            }
            btn.textContent = res.added ? 'Comparing' : 'Compare';
            initNavbar('jobs');
        });
    });
    jobsList.querySelectorAll('.save-card-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            if (!id)
                return;
            const saved = toggleSavedJobId(id);
            btn.textContent = saved ? 'Saved' : 'Save Job';
        });
    });
    renderPagination(totalPages);
}
function renderPagination(totalPages) {
    if (!paginationEl)
        return;
    if (totalPages <= 1) {
        paginationEl.innerHTML = '';
        return;
    }
    let html = `<button type="button" class="btn btn-secondary btn-sm" id="prev-page-btn" ${currentPage === 1 ? 'disabled' : ''}>Prev</button>`;
    for (let i = 1; i <= totalPages; i++) {
        html += `<button type="button" class="btn ${i === currentPage ? 'btn-primary' : 'btn-secondary'} btn-sm page-num-btn" data-page="${i}">${i}</button>`;
    }
    html += `<button type="button" class="btn btn-secondary btn-sm" id="next-page-btn" ${currentPage === totalPages ? 'disabled' : ''}>Next</button>`;
    paginationEl.innerHTML = html;
    getEl('prev-page-btn')?.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderJobs();
        }
    });
    getEl('next-page-btn')?.addEventListener('click', () => {
        if (currentPage < totalPages) {
            currentPage++;
            renderJobs();
        }
    });
    paginationEl.querySelectorAll('.page-num-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            currentPage = Number(btn.dataset.page || '1');
            renderJobs();
        });
    });
}
[keywordInput, locationInput, companyInput, minSalaryInput, maxSalaryInput].forEach((el) => el?.addEventListener('input', () => {
    currentPage = 1;
    renderJobs();
}));
[categorySelect, typeSelect, workModeSelect, experienceSelect, dateSelect, sortSelect].forEach((el) => el?.addEventListener('change', () => {
    currentPage = 1;
    renderJobs();
}));
resetBtn?.addEventListener('click', () => {
    if (keywordInput)
        keywordInput.value = '';
    if (locationInput)
        locationInput.value = '';
    if (companyInput)
        companyInput.value = '';
    if (categorySelect)
        categorySelect.value = '';
    if (typeSelect)
        typeSelect.value = '';
    if (workModeSelect)
        workModeSelect.value = '';
    if (experienceSelect)
        experienceSelect.value = '';
    if (minSalaryInput)
        minSalaryInput.value = '';
    if (maxSalaryInput)
        maxSalaryInput.value = '';
    if (dateSelect)
        dateSelect.value = '';
    if (sortSelect)
        sortSelect.value = 'newest';
    currentPage = 1;
    renderJobs();
});
renderJobs();
