import { initNavbar } from '../components/navbar.js';
import { Job } from '../types/models.js';
import { escapeHtml, getEl } from '../utils/dom.js';
import {
  clearCompareJobIds,
  getCompareJobIds,
  getJobs,
  toggleCompareJobId
} from '../utils/storage.js';

initNavbar('compare');
renderComparison();

getEl<HTMLButtonElement>('clear-compare-btn')?.addEventListener('click', () => {
  clearCompareJobIds();
  initNavbar('compare');
  renderComparison();
});

function renderComparison(): void {
  const container = getEl<HTMLElement>('compare-container');
  if (!container) return;

  const ids = getCompareJobIds();
  const allJobs = getJobs();
  const jobs = ids
    .map((id) => allJobs.find((j) => j.id === id))
    .filter((j): j is Job => Boolean(j));

  if (jobs.length === 0) {
    container.innerHTML = `
      <div class="card" style="text-align:center; padding:3rem;">
        <h2 style="margin-bottom:0.5rem; color:var(--navy);">No Jobs Selected for Comparison</h2>
        <p class="text-muted" style="margin-bottom:1.25rem;">Select up to 3 jobs from the job board or job details page to compare them side by side.</p>
        <a href="jobs.html" class="btn btn-primary">Browse Jobs</a>
      </div>
    `;
    return;
  }

  const getWorkMode = (job: Job): string =>
    job.workMode ?? (job.type === 'Remote' || job.location.toLowerCase().includes('remote') ? 'Remote' : 'Onsite');

  const rows: Array<{ label: string; render: (j: Job) => string }> = [
    { label: 'Company', render: (j) => escapeHtml(j.company) },
    { label: 'Salary Range', render: (j) => escapeHtml(j.salary) },
    { label: 'Location', render: (j) => escapeHtml(j.location) },
    { label: 'Employment Type', render: (j) => `<span class="badge badge-navy">${escapeHtml(j.type)}</span>` },
    { label: 'Work Mode', render: (j) => escapeHtml(getWorkMode(j)) },
    { label: 'Experience', render: (j) => escapeHtml(j.experience) },
    { label: 'Category', render: (j) => escapeHtml(j.category) },
    { label: 'Description', render: (j) => `<span class="text-muted">${escapeHtml(j.description)}</span>` },
    {
      label: 'Requirements',
      render: (j) =>
        `<ul class="details-list">${j.requirements.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>`
    }
  ];

  container.innerHTML = `
    <div class="table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th style="width:180px;">Attribute</th>
            ${jobs
              .map(
                (j) => `
              <th>
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.5rem;">
                  <a href="job-details.html?id=${encodeURIComponent(j.id)}" style="color:var(--navy); font-weight:700; text-transform:none; font-size:1rem;">${escapeHtml(j.title)}</a>
                  <button type="button" class="btn btn-danger btn-sm remove-compare-btn" data-id="${escapeHtml(j.id)}">Remove</button>
                </div>
              </th>
            `
              )
              .join('')}
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (row) => `
            <tr>
              <td style="font-weight:600; color:var(--navy);">${row.label}</td>
              ${jobs.map((j) => `<td>${row.render(j)}</td>`).join('')}
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('.remove-compare-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.id) {
        toggleCompareJobId(btn.dataset.id);
        initNavbar('compare');
        renderComparison();
      }
    });
  });
}
