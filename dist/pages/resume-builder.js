import { initNavbar } from '../components/navbar.js';
import { enforceRoleGuard, escapeHtml, getEl } from '../utils/dom.js';
import { getCandidateProfiles, getCurrentUser, getResumes, saveResumes } from '../utils/storage.js';
if (enforceRoleGuard('candidate')) {
    initNavbar('dashboard');
    initResumeBuilder();
}
function initResumeBuilder() {
    const user = getCurrentUser();
    if (!user)
        return;
    const nameInput = getEl('res-name');
    const emailInput = getEl('res-email');
    const phoneInput = getEl('res-phone');
    const locationInput = getEl('res-location');
    const summaryInput = getEl('res-summary');
    const experienceInput = getEl('res-experience');
    const educationInput = getEl('res-education');
    const skillsInput = getEl('res-skills');
    const previewEl = getEl('resume-preview');
    const form = getEl('resume-form');
    const alertBox = getEl('resume-alert');
    const fillFromData = () => {
        const savedResume = getResumes().find((r) => r.candidateId === user.id);
        const profile = getCandidateProfiles().find((p) => p.userId === user.id);
        const source = savedResume ?? profile;
        if (nameInput)
            nameInput.value = source?.fullName ?? user.name;
        if (emailInput)
            emailInput.value = source?.email ?? user.email;
        if (phoneInput)
            phoneInput.value = source?.phone ?? '';
        if (locationInput)
            locationInput.value = source?.location ?? '';
        if (summaryInput)
            summaryInput.value = source?.summary ?? '';
        if (experienceInput)
            experienceInput.value = source?.experience ?? '';
        if (educationInput)
            educationInput.value = source?.education ?? '';
        if (skillsInput)
            skillsInput.value = source?.skills.join(', ') ?? '';
    };
    const renderPreview = () => {
        if (!previewEl)
            return;
        const name = nameInput?.value.trim() || user.name;
        const email = emailInput?.value.trim() || user.email;
        const phone = phoneInput?.value.trim() || '';
        const location = locationInput?.value.trim() || '';
        const summary = summaryInput?.value.trim() || '';
        const experience = experienceInput?.value.trim() || '';
        const education = educationInput?.value.trim() || '';
        const skills = (skillsInput?.value ?? '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        const contactLine = [email, phone, location].filter(Boolean).map(escapeHtml).join(' | ');
        previewEl.innerHTML = `
      <div style="border-bottom:2px solid var(--navy); padding-bottom:1rem; margin-bottom:1.25rem;">
        <h2 style="font-size:1.6rem; font-weight:700; color:var(--navy);">${escapeHtml(name)}</h2>
        <p class="text-muted" style="font-size:0.9rem; margin-top:0.25rem;">${contactLine}</p>
      </div>
      ${summary
            ? `<div style="margin-bottom:1.25rem;">
              <h3 style="font-size:0.95rem; text-transform:uppercase; letter-spacing:0.05em; color:var(--navy); margin-bottom:0.35rem;">Professional Summary</h3>
              <p style="font-size:0.92rem;">${escapeHtml(summary)}</p>
            </div>`
            : ''}
      ${experience
            ? `<div style="margin-bottom:1.25rem;">
              <h3 style="font-size:0.95rem; text-transform:uppercase; letter-spacing:0.05em; color:var(--navy); margin-bottom:0.35rem;">Work Experience</h3>
              <p style="font-size:0.92rem; white-space:pre-line;">${escapeHtml(experience)}</p>
            </div>`
            : ''}
      ${education
            ? `<div style="margin-bottom:1.25rem;">
              <h3 style="font-size:0.95rem; text-transform:uppercase; letter-spacing:0.05em; color:var(--navy); margin-bottom:0.35rem;">Education</h3>
              <p style="font-size:0.92rem; white-space:pre-line;">${escapeHtml(education)}</p>
            </div>`
            : ''}
      ${skills.length > 0
            ? `<div>
              <h3 style="font-size:0.95rem; text-transform:uppercase; letter-spacing:0.05em; color:var(--navy); margin-bottom:0.45rem;">Skills</h3>
              <div style="display:flex; flex-wrap:wrap; gap:0.4rem;">
                ${skills.map((s) => `<span class="badge badge-gray">${escapeHtml(s)}</span>`).join('')}
              </div>
            </div>`
            : ''}
    `;
    };
    fillFromData();
    renderPreview();
    [nameInput, emailInput, phoneInput, locationInput, summaryInput, experienceInput, educationInput, skillsInput].forEach((el) => el?.addEventListener('input', renderPreview));
    getEl('load-profile-btn')?.addEventListener('click', () => {
        const profile = getCandidateProfiles().find((p) => p.userId === user.id);
        if (!profile)
            return;
        if (nameInput)
            nameInput.value = profile.fullName;
        if (emailInput)
            emailInput.value = profile.email;
        if (phoneInput)
            phoneInput.value = profile.phone;
        if (locationInput)
            locationInput.value = profile.location;
        if (summaryInput)
            summaryInput.value = profile.summary;
        if (experienceInput)
            experienceInput.value = profile.experience;
        if (educationInput)
            educationInput.value = profile.education;
        if (skillsInput)
            skillsInput.value = profile.skills.join(', ');
        renderPreview();
    });
    getEl('print-resume-btn')?.addEventListener('click', () => {
        window.print();
    });
    form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const resume = {
            id: `res-${user.id}`,
            candidateId: user.id,
            fullName: nameInput?.value.trim() || user.name,
            email: emailInput?.value.trim() || user.email,
            phone: phoneInput?.value.trim() || '',
            location: locationInput?.value.trim() || '',
            summary: summaryInput?.value.trim() || '',
            experience: experienceInput?.value.trim() || '',
            education: educationInput?.value.trim() || '',
            skills: (skillsInput?.value ?? '')
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            updatedAt: new Date().toISOString().split('T')[0]
        };
        const all = getResumes().filter((r) => r.candidateId !== user.id);
        all.push(resume);
        saveResumes(all);
        if (alertBox) {
            alertBox.innerHTML = `<div class="alert alert-success">Resume saved successfully.</div>`;
        }
    });
}
