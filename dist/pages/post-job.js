import { initNavbar } from '../components/navbar.js';
import { INITIAL_CATEGORIES } from '../data/mockData.js';
import { enforceRoleGuard, getEl, getQueryParam } from '../utils/dom.js';
import { getCurrentUser, getJobs, saveJobs } from '../utils/storage.js';
if (enforceRoleGuard('employer')) {
    initNavbar('post-job');
    initPostJobForm();
}
function initPostJobForm() {
    const user = getCurrentUser();
    if (!user)
        return;
    const editJobId = getQueryParam('edit');
    const existingJob = editJobId
        ? getJobs().find((j) => j.id === editJobId && (j.employerId === user.id || j.company === user.companyName))
        : undefined;
    const titleInput = getEl('job-title');
    const companyInput = getEl('job-company');
    const locationInput = getEl('job-location');
    const typeSelect = getEl('job-type');
    const expSelect = getEl('job-experience');
    const categorySelect = getEl('job-category');
    const salaryInput = getEl('job-salary');
    const expiryInput = getEl('job-expiry');
    const descInput = getEl('job-description');
    const form = getEl('post-job-form');
    const alertBox = getEl('post-job-alert');
    if (categorySelect) {
        INITIAL_CATEGORIES.forEach((cat) => {
            const opt = document.createElement('option');
            opt.value = cat.name;
            opt.textContent = cat.name;
            categorySelect.appendChild(opt);
        });
    }
    if (existingJob) {
        if (titleInput)
            titleInput.value = existingJob.title;
        if (companyInput)
            companyInput.value = existingJob.company;
        if (locationInput)
            locationInput.value = existingJob.location;
        if (typeSelect)
            typeSelect.value = existingJob.type;
        if (expSelect)
            expSelect.value = existingJob.experience;
        if (categorySelect)
            categorySelect.value = existingJob.category;
        if (salaryInput)
            salaryInput.value = existingJob.salary;
        if (expiryInput && existingJob.expiryDate)
            expiryInput.value = existingJob.expiryDate;
        if (descInput)
            descInput.value = existingJob.description;
    }
    else if (companyInput && user.companyName) {
        companyInput.value = user.companyName;
    }
    form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = titleInput?.value.trim() ?? '';
        const company = companyInput?.value.trim() ?? 'Company';
        const location = locationInput?.value.trim() ?? '';
        const type = typeSelect?.value || 'Full-time';
        const experience = expSelect?.value || 'Mid-Level';
        const category = categorySelect?.value ?? 'Software Engineering';
        const salary = salaryInput?.value.trim() ?? '';
        const expiryDate = expiryInput?.value || undefined;
        const description = descInput?.value.trim() ?? '';
        const initials = company
            .split(' ')
            .map((w) => w[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
        const jobs = getJobs();
        if (existingJob) {
            const updated = jobs.map((j) => j.id === existingJob.id
                ? {
                    ...j,
                    title,
                    company,
                    companyLogo: initials || 'JB',
                    location,
                    type,
                    category,
                    experience,
                    salary,
                    expiryDate,
                    description
                }
                : j);
            saveJobs(updated);
            if (alertBox) {
                alertBox.innerHTML = `<div class="alert alert-success">Job updated successfully. <a href="employer-dashboard.html" style="text-decoration:underline; font-weight:700;">Return to Dashboard</a></div>`;
            }
            return;
        }
        const newJob = {
            id: `job-${Date.now()}`,
            title,
            company,
            companyLogo: initials || 'JB',
            location,
            type,
            category,
            experience,
            salary,
            postedDate: 'Just now',
            createdAt: new Date().toISOString().split('T')[0],
            expiryDate,
            featured: true,
            status: 'Active',
            approvalStatus: 'Approved',
            employerId: user.id,
            description,
            responsibilities: ['Collaborate with cross-functional teams to deliver high-quality work.'],
            requirements: ['Relevant experience in the specified domain.']
        };
        jobs.unshift(newJob);
        saveJobs(jobs);
        if (alertBox) {
            alertBox.innerHTML = `<div class="alert alert-success">Job published. <a href="employer-dashboard.html" style="text-decoration:underline; font-weight:700;">Go to Employer Dashboard</a></div>`;
        }
        form.reset();
    });
}
