import { initNavbar } from '../components/navbar.js';
import { CandidateProfile } from '../types/models.js';
import { enforceRoleGuard, getEl } from '../utils/dom.js';
import { getCandidateProfiles, getCurrentUser, saveCandidateProfiles } from '../utils/storage.js';

if (enforceRoleGuard('candidate')) {
  initNavbar('dashboard');
  initCandidateProfile();
}

export function calculateProfileCompletion(profile: Partial<CandidateProfile>): {
  percentage: number;
  missing: string[];
} {
  const checks: Array<{ label: string; filled: boolean }> = [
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

function initCandidateProfile(): void {
  const user = getCurrentUser();
  if (!user) return;

  const profiles = getCandidateProfiles();
  const existing = profiles.find((p) => p.userId === user.id);

  const nameInput = getEl<HTMLInputElement>('prof-name');
  const emailInput = getEl<HTMLInputElement>('prof-email');
  const phoneInput = getEl<HTMLInputElement>('prof-phone');
  const locationInput = getEl<HTMLInputElement>('prof-location');
  const summaryInput = getEl<HTMLTextAreaElement>('prof-summary');
  const educationInput = getEl<HTMLTextAreaElement>('prof-education');
  const skillsInput = getEl<HTMLInputElement>('prof-skills');
  const experienceInput = getEl<HTMLTextAreaElement>('prof-experience');
  const form = getEl<HTMLFormElement>('candidate-profile-form');
  const alertBox = getEl<HTMLElement>('profile-alert');

  if (nameInput) nameInput.value = existing?.fullName ?? user.name;
  if (emailInput) emailInput.value = existing?.email ?? user.email;
  if (phoneInput) phoneInput.value = existing?.phone ?? '';
  if (locationInput) locationInput.value = existing?.location ?? '';
  if (summaryInput) summaryInput.value = existing?.summary ?? '';
  if (educationInput) educationInput.value = existing?.education ?? '';
  if (skillsInput) skillsInput.value = existing?.skills.join(', ') ?? '';
  if (experienceInput) experienceInput.value = existing?.experience ?? '';

  const updateCompletionUI = (prof: Partial<CandidateProfile>): void => {
    const { percentage, missing } = calculateProfileCompletion(prof);
    const badge = getEl<HTMLElement>('profile-completion-badge');
    const bar = getEl<HTMLElement>('profile-completion-bar');
    const hint = getEl<HTMLElement>('profile-completion-hint');

    if (badge) badge.textContent = `${percentage}%`;
    if (bar) bar.style.width = `${percentage}%`;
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

    const updatedProfile: CandidateProfile = {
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
