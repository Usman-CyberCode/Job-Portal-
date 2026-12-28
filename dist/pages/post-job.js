import { initNavbar } from '../components/navbar.js';
import { INITIAL_CATEGORIES } from '../data/mockData.js';
import { enforceRoleGuard, getEl } from '../utils/dom.js';
import { getCurrentUser, getJobs, saveJobs } from '../utils/storage.js';
if (enforceRoleGuard('employer')) {
    initNavbar('post-job');
    initPostJobForm();
}
function initPostJobForm() {
    const user = getCurrentUser();
    const categorySelect = getEl('job-category');
    const companyInput = getEl('job-company');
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
    if (companyInput && user?.companyName) {
        companyInput.value = user.companyName;
    }
    form?.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!user)
            return;
        const title = getEl('job-title')?.value.trim() ?? '';
        const company = companyInput?.value.trim() ?? 'Company';
        const location = getEl('job-location')?.value.trim() ?? '';
        const type = getEl('job-type')?.value || 'Full-time';
        const experience = getEl('job-experience')?.value || 'Mid-Level';
        const category = categorySelect?.value ?? 'Software Engineering';
        const salary = getEl('job-salary')?.value.trim() ?? '';
        const description = getEl('job-description')?.value.trim() ?? '';
        const initials = company
            .split(' ')
            .map((w) => w[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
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
            featured: true,
            status: 'Active',
            employerId: user.id,
            description,
            responsibilities: ['Collaborate with cross-functional teams to deliver high-quality work.'],
            requirements: ['Relevant experience in the specified domain.']
        };
        const jobs = getJobs();
        jobs.unshift(newJob);
        saveJobs(jobs);
        if (alertBox) {
            alertBox.innerHTML = `<div class="alert alert-success">Job published! <a href="employer-dashboard.html" style="text-decoration:underline; font-weight:700;">Go to Employer Dashboard</a></div>`;
        }
        form.reset();
    });
}
