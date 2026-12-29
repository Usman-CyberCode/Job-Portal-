import { initNavbar } from '../components/navbar.js';
import { escapeHtml, getEl, getQueryParam } from '../utils/dom.js';
import {
  addApplicationSafely,
  addNotification,
  getCompanies,
  getCompareJobIds,
  getCurrentUser,
  getJobReports,
  getJobs,
  getSavedJobIds,
  recordJobView,
  saveJobReports,
  toggleCompareJobId,
  toggleSavedJobId
} from '../utils/storage.js';

initNavbar('jobs');

const jobId = getQueryParam('id');
const job = getJobs().find((j) => j.id === jobId);

const detailsContainer = getEl<HTMLElement>('job-details-content');
const companyInfoContainer = getEl<HTMLElement>('company-info-card');
const applyForm = getEl<HTMLFormElement>('apply-form');
const applyAlert = getEl<HTMLElement>('apply-alert');
const applyName = getEl<HTMLInputElement>('apply-name');
const applyEmail = getEl<HTMLInputElement>('apply-email');
const applyCover = getEl<HTMLTextAreaElement>('apply-cover');
const saveJobBtn = getEl<HTMLButtonElement>('save-job-btn');
const compareJobBtn = getEl<HTMLButtonElement>('compare-job-btn');

const currentUser = getCurrentUser();
if (currentUser) {
  if (applyName) applyName.value = currentUser.name;
  if (applyEmail) applyEmail.value = currentUser.email;
  if (job && currentUser.role === 'candidate') {
    recordJobView(currentUser.id, job.id);
  }
}

if (!job && detailsContainer) {
  detailsContainer.innerHTML = `
    <div class="card">
      <h2>Job Not Found</h2>
      <p class="text-muted" style="margin:0.75rem 0 1.25rem;">The requested job listing could not be found.</p>
      <a href="jobs.html" class="btn btn-primary">Back to Jobs</a>
    </div>
  `;
} else if (job && detailsContainer) {
  detailsContainer.innerHTML = `
    <div class="card">
      <div class="job-card-header">
        <div>
          <h1 style="font-size:1.65rem; font-weight:700; color:var(--navy);">${escapeHtml(job.title)}</h1>
          <p class="job-company">${escapeHtml(job.company)} &middot; ${escapeHtml(job.location)}</p>
        </div>
        <div style="display:flex; align-items:center; gap:0.75rem; flex-wrap:wrap;">
          <span class="badge badge-navy">${escapeHtml(job.type)}</span>
          <a href="#apply-card" class="btn btn-primary btn-sm" id="header-apply-btn">Apply Now</a>
        </div>
      </div>

      <div class="job-meta" style="padding:1rem 0; border-top:1px solid var(--border); border-bottom:1px solid var(--border);">
        <span>Experience: ${escapeHtml(job.experience)}</span>
        <span>Salary: ${escapeHtml(job.salary)}</span>
        <span>Category: ${escapeHtml(job.category)}</span>
        <span>Posted ${escapeHtml(job.postedDate)}</span>
      </div>

      <div style="margin-top:1.5rem;">
        <h3 style="font-size:1.15rem; font-weight:700; color:var(--navy-deep); margin-bottom:0.6rem;">Role Overview</h3>
        <p class="text-muted">${escapeHtml(job.description)}</p>
      </div>

      <div style="margin-top:1.5rem;">
        <h3 style="font-size:1.15rem; font-weight:700; color:var(--navy-deep); margin-bottom:0.6rem;">Key Responsibilities</h3>
        <ul class="details-list">
          ${job.responsibilities.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
        </ul>
      </div>

      <div style="margin-top:1.5rem;">
        <h3 style="font-size:1.15rem; font-weight:700; color:var(--navy-deep); margin-bottom:0.6rem;">Requirements</h3>
        <ul class="details-list">
          ${job.requirements.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
        </ul>
      </div>

      <div style="margin-top:1.5rem;">
        <h3 style="font-size:1.15rem; font-weight:700; color:var(--navy-deep); margin-bottom:0.6rem;">Benefits &amp; Perks</h3>
        <ul class="details-list">
          <li>Competitive compensation (${escapeHtml(job.salary)}) and performance bonuses</li>
          <li>Comprehensive health, dental, and vision coverage</li>
          <li>Flexible working hours and professional development stipend</li>
        </ul>
      </div>
    </div>
  `;

  getEl<HTMLAnchorElement>('header-apply-btn')?.addEventListener('click', () => {
    applyName?.focus();
  });

  const company = getCompanies().find((c) => c.name === job.company);
  if (companyInfoContainer) {
    companyInfoContainer.innerHTML = `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem;">
          <h3 style="font-size:1.15rem; font-weight:700; color:var(--navy);">About <a href="company-profile.html?name=${encodeURIComponent(job.company)}" style="color:var(--blue); text-decoration:underline;">${escapeHtml(job.company)}</a></h3>
          ${company?.verified ? '<span class="badge badge-success">Verified Employer</span>' : ''}
        </div>
        <p class="text-muted" style="margin-bottom:0.85rem;">${escapeHtml(company?.description ?? 'Leading organization hiring top talent on JobBridge.')}</p>
        <div class="job-meta" style="margin:0;">
          <span>Industry: ${escapeHtml(company?.industry ?? job.category)}</span>
          <span>Size: ${escapeHtml(company?.size ?? '50-200 employees')}</span>
          <span>Location: ${escapeHtml(company?.location ?? job.location)}</span>
        </div>
      </div>
    `;
  }
}

function updateSaveButton(): void {
  if (!saveJobBtn || !job) return;
  const isSaved = getSavedJobIds().includes(job.id);
  saveJobBtn.textContent = isSaved ? 'Saved' : 'Save Job';
}

updateSaveButton();

saveJobBtn?.addEventListener('click', () => {
  if (!job) return;
  toggleSavedJobId(job.id);
  updateSaveButton();
});

function updateCompareButton(): void {
  if (!compareJobBtn || !job) return;
  const isComparing = getCompareJobIds().includes(job.id);
  compareJobBtn.textContent = isComparing ? 'Remove from Compare' : 'Add to Compare';
}

updateCompareButton();

compareJobBtn?.addEventListener('click', () => {
  if (!job) return;
  const res = toggleCompareJobId(job.id);
  if (res.limitReached) {
    window.alert('You can compare up to 3 jobs at a time.');
    return;
  }
  updateCompareButton();
  initNavbar('jobs');
});

applyForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!job || !applyAlert) return;

  if (!currentUser) {
    applyAlert.innerHTML = `<div class="alert alert-danger">Please <a href="login.html" style="text-decoration:underline; font-weight:700;">sign in</a> as a candidate to apply.</div>`;
    return;
  }

  const today = new Date().toISOString().split('T')[0];
  const added = addApplicationSafely({
    id: `app-${Date.now()}`,
    jobId: job.id,
    jobTitle: job.title,
    company: job.company,
    candidateId: currentUser.id,
    candidateName: applyName?.value.trim() || currentUser.name,
    candidateEmail: applyEmail?.value.trim() || currentUser.email,
    coverLetter: applyCover?.value.trim() || '',
    appliedDate: today,
    status: 'Applied',
    statusHistory: [{ status: 'Applied', date: today, note: 'Application submitted' }]
  });

  if (!added) {
    applyAlert.innerHTML = `<div class="alert alert-danger">You have already applied for this position.</div>`;
    return;
  }

  if (job.employerId) {
    addNotification(
      job.employerId,
      'New Job Application',
      `${applyName?.value.trim() || currentUser.name} applied for ${job.title}.`
    );
  }
  addNotification(
    currentUser.id,
    'Application Submitted',
    `Your application for ${job.title} at ${job.company} was submitted.`
  );

  applyAlert.innerHTML = `<div class="alert alert-success">Application submitted successfully. Track it in your <a href="applications.html" style="text-decoration:underline; font-weight:700;">Applications</a> page.</div>`;
  applyForm.reset();
});

const reportCard = getEl<HTMLElement>('report-job-card');
const reportForm = getEl<HTMLFormElement>('report-job-form');
const reportAlert = getEl<HTMLElement>('report-alert');

if (currentUser?.role === 'candidate' && job && reportCard) {
  reportCard.classList.remove('hidden');
}

reportForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!job || !currentUser || !reportAlert) return;

  const reports = getJobReports();
  const duplicate = reports.some((r) => r.jobId === job.id && r.reporterId === currentUser.id);
  if (duplicate) {
    reportAlert.innerHTML = `<div class="alert alert-danger">You have already reported this job posting.</div>`;
    return;
  }

  const reason = getEl<HTMLSelectElement>('report-reason')?.value ?? 'Other';
  const details = getEl<HTMLTextAreaElement>('report-details')?.value.trim() ?? '';

  reports.unshift({
    id: `rep-${Date.now()}`,
    jobId: job.id,
    jobTitle: job.title,
    reporterId: currentUser.id,
    reason,
    details,
    status: 'Pending',
    createdAt: new Date().toISOString().split('T')[0]
  });

  saveJobReports(reports);
  reportAlert.innerHTML = `<div class="alert alert-success">Report submitted for admin review.</div>`;
  reportForm.reset();
});
