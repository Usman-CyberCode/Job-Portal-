import { initNavbar } from '../components/navbar.js';
import { enforceRoleGuard, getEl } from '../utils/dom.js';
import { getCompanies, getCurrentUser, saveCompanies, setCurrentUser } from '../utils/storage.js';
if (enforceRoleGuard('employer')) {
    initNavbar('dashboard');
    initEmployerCompany();
}
function initEmployerCompany() {
    const user = getCurrentUser();
    if (!user)
        return;
    const companies = getCompanies();
    const existing = companies.find((c) => c.employerId === user.id || (user.companyName && c.name.toLowerCase() === user.companyName.toLowerCase()));
    const nameInput = getEl('comp-name');
    const industryInput = getEl('comp-industry');
    const locationInput = getEl('comp-location');
    const sizeInput = getEl('comp-size');
    const foundedInput = getEl('comp-founded');
    const websiteInput = getEl('comp-website');
    const emailInput = getEl('comp-email');
    const logoUrlInput = getEl('comp-logo-url');
    const descInput = getEl('comp-description');
    const publicLink = getEl('view-public-company-link');
    const form = getEl('employer-company-form');
    const alertBox = getEl('company-alert');
    if (nameInput)
        nameInput.value = existing?.name ?? user.companyName ?? '';
    if (industryInput)
        industryInput.value = existing?.industry ?? '';
    if (locationInput)
        locationInput.value = existing?.location ?? '';
    if (sizeInput)
        sizeInput.value = existing?.size ?? '';
    if (foundedInput)
        foundedInput.value = existing?.foundedYear ?? '';
    if (websiteInput)
        websiteInput.value = existing?.website ?? '';
    if (emailInput)
        emailInput.value = existing?.contactEmail ?? user.email;
    if (logoUrlInput)
        logoUrlInput.value = existing?.logoUrl ?? '';
    if (descInput)
        descInput.value = existing?.description ?? '';
    if (publicLink && existing) {
        publicLink.href = `company-profile.html?id=${encodeURIComponent(existing.id)}`;
    }
    form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = nameInput?.value.trim() || 'Company';
        const initials = name
            .split(' ')
            .map((w) => w[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
        const updated = {
            id: existing?.id ?? `comp-${Date.now()}`,
            name,
            industry: industryInput?.value.trim() || '',
            location: locationInput?.value.trim() || '',
            size: sizeInput?.value.trim() || '',
            foundedYear: foundedInput?.value.trim() || undefined,
            website: websiteInput?.value.trim() || undefined,
            contactEmail: emailInput?.value.trim() || user.email,
            logoUrl: logoUrlInput?.value.trim() || undefined,
            employerId: user.id,
            openPositions: existing?.openPositions ?? 0,
            logoInitials: initials || 'JB',
            description: descInput?.value.trim() || '',
            verified: existing?.verified ?? false
        };
        const all = getCompanies().filter((c) => c.id !== updated.id);
        all.push(updated);
        saveCompanies(all);
        setCurrentUser({ ...user, companyName: name });
        if (publicLink) {
            publicLink.href = `company-profile.html?id=${encodeURIComponent(updated.id)}`;
        }
        if (alertBox) {
            alertBox.innerHTML = `<div class="alert alert-success">Company profile saved successfully.</div>`;
        }
    });
}
