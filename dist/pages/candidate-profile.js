import { initNavbar } from '../components/navbar.js';
import { enforceRoleGuard, getEl } from '../utils/dom.js';
import { getCandidateProfiles, getCurrentUser, saveCandidateProfiles } from '../utils/storage.js';
if (enforceRoleGuard('candidate')) {
    initNavbar('dashboard');
    initCandidateProfile();
}
export function calculateProfileCompletion(profile) {
    const checks = [
        { label: 'Full Name', filled: Boolean(profile.fullName?.trim()) },
        { label: 'Email', filled: Boolean(profile.email?.trim()) },
        { label: 'Phone', filled: Boolean(profile.phone?.trim()) },
        { label: 'Location', filled: Boolean(profile.location?.trim()) },
        { label: 'Summary', filled: Boolean(profile.summary?.trim()) },
        { label: 'Education', filled: Boolean(profile.education?.trim()) },
        { label: 'Skills', filled: Boolean(profile.skills && profile.skills.length > 0) },
        { label: 'Experience', filled: Boolean(profile.experience?.trim()) }
    ];
    const completed = checks.filter((c) => c.filled).length;
    const missing = checks.filter((c) => !c.filled).map((c) => c.label);
    return {
        percentage: Math.round((completed / checks.length) * 100),
        missing
    };
}
function initCandidateProfile() {
    const user = getCurrentUser();
    if (!user)
        return;
    const profiles = getCandidateProfiles();
    const existing = profiles.find((p) => p.userId === user.id);
    const nameInput = getEl('prof-name');
    const emailInput = getEl('prof-email');
    const phoneInput = getEl('prof-phone');
    const locationInput = getEl('prof-location');
    const summaryInput = getEl('prof-summary');
    const educationInput = getEl('prof-education');
    const skillsInput = getEl('prof-skills');
    const experienceInput = getEl('prof-experience');
    const form = getEl('candidate-profile-form');
    const alertBox = getEl('profile-alert');
    if (nameInput)
        nameInput.value = existing?.fullName ?? user.name;
    if (emailInput)
        emailInput.value = existing?.email ?? user.email;
    if (phoneInput)
        phoneInput.value = existing?.phone ?? '';
    if (locationInput)
        locationInput.value = existing?.location ?? '';
    if (summaryInput)
        summaryInput.value = existing?.summary ?? '';
    if (educationInput)
        educationInput.value = existing?.education ?? '';
    if (skillsInput)
        skillsInput.value = existing?.skills.join(', ') ?? '';
    if (experienceInput)
        experienceInput.value = existing?.experience ?? '';
    const updateCompletionUI = (prof) => {
        const { percentage, missing } = calculateProfileCompletion(prof);
        const badge = getEl('profile-completion-badge');
        const bar = getEl('profile-completion-bar');
        const hint = getEl('profile-completion-hint');
        if (badge)
            badge.textContent = `${percentage}%`;
        if (bar)
            bar.style.width = `${percentage}%`;
        if (hint) {
            hint.textContent =
                missing.length === 0
                    ? 'Your profile is complete and ready for employers.'
                    : `Incomplete sections: ${missing.join(', ')}`;
        }
    };
    updateCompletionUI(existing ?? { fullName: user.name, email: user.email });
    form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const skills = (skillsInput?.value ?? '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        const updatedProfile = {
            userId: user.id,
            fullName: nameInput?.value.trim() || user.name,
            email: emailInput?.value.trim() || user.email,
            phone: phoneInput?.value.trim() || '',
            location: locationInput?.value.trim() || '',
            summary: summaryInput?.value.trim() || '',
            education: educationInput?.value.trim() || '',
            skills,
            experience: experienceInput?.value.trim() || '',
            updatedAt: new Date().toISOString().split('T')[0]
        };
        const allProfiles = getCandidateProfiles().filter((p) => p.userId !== user.id);
        allProfiles.push(updatedProfile);
        saveCandidateProfiles(allProfiles);
        updateCompletionUI(updatedProfile);
        if (alertBox) {
            alertBox.innerHTML = `<div class="alert alert-success">Profile saved successfully.</div>`;
        }
    });
}
