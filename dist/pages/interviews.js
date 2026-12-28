import { initNavbar } from '../components/navbar.js';
import { escapeHtml, getEl } from '../utils/dom.js';
import { addNotification, getApplications, getCurrentUser, getInterviews, getJobs, saveApplications, saveInterviews } from '../utils/storage.js';
const user = getCurrentUser();
if (!user) {
    window.location.href = 'login.html';
}
else {
    initNavbar('interviews');
    initInterviewsPage();
}
function initInterviewsPage() {
    if (!user)
        return;
    const employerSection = getEl('employer-schedule-section');
    const appSelect = getEl('int-application');
    const form = getEl('interview-form');
    const alertBox = getEl('interview-alert');
    const editIdInput = getEl('int-edit-id');
    const cancelEditBtn = getEl('int-cancel-edit-btn');
    const formTitle = getEl('schedule-form-title');
    const submitBtn = getEl('int-submit-btn');
    if (user.role === 'employer' && employerSection) {
        employerSection.classList.remove('hidden');
        const myJobs = getJobs().filter((j) => j.employerId === user.id || j.company === user.companyName);
        const myJobIds = new Set(myJobs.map((j) => j.id));
        const myApps = getApplications().filter((a) => myJobIds.has(a.jobId));
        if (appSelect) {
            appSelect.innerHTML =
                myApps.length === 0
                    ? `<option value="">No applicants available</option>`
                    : myApps
                        .map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.candidateName)} — ${escapeHtml(a.jobTitle)}</option>`)
                        .join('');
        }
        cancelEditBtn?.addEventListener('click', () => {
            if (editIdInput)
                editIdInput.value = '';
            form?.reset();
            cancelEditBtn.classList.add('hidden');
            if (formTitle)
                formTitle.textContent = 'Schedule New Interview';
            if (submitBtn)
                submitBtn.textContent = 'Send Interview Invitation';
        });
        form?.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!alertBox)
                return;
            const appId = appSelect?.value ?? '';
            const app = myApps.find((a) => a.id === appId);
            const date = getEl('int-date')?.value ?? '';
            const time = getEl('int-time')?.value ?? '';
            const duration = getEl('int-duration')?.value.trim() || '45 mins';
            const type = getEl('int-type')?.value || 'Online';
            const locationOrLink = getEl('int-location')?.value.trim() ?? '';
            const instructions = getEl('int-instructions')?.value.trim() || '';
            const today = new Date().toISOString().split('T')[0];
            if (!date || date < today) {
                alertBox.innerHTML = `<div class="alert alert-danger">Please select a valid upcoming interview date.</div>`;
                return;
            }
            const editingId = editIdInput?.value ?? '';
            const interviews = getInterviews();
            if (editingId) {
                const updated = interviews.map((inv) => {
                    if (inv.id !== editingId || inv.employerId !== user.id)
                        return inv;
                    addNotification(inv.candidateId, 'Interview Rescheduled', `Your interview for ${inv.jobTitle} at ${inv.company} was updated to ${date} at ${time}.`);
                    return {
                        ...inv,
                        date,
                        time,
                        duration,
                        type,
                        locationOrLink,
                        instructions,
                        responseStatus: 'Pending'
                    };
                });
                saveInterviews(updated);
                alertBox.innerHTML = `<div class="alert alert-success">Interview updated and candidate notified.</div>`;
                cancelEditBtn?.click();
                renderInterviewsTable();
                return;
            }
            if (!app) {
                alertBox.innerHTML = `<div class="alert alert-danger">Please select a valid candidate application.</div>`;
                return;
            }
            const duplicate = interviews.some((inv) => inv.applicationId === app.id && inv.status === 'Scheduled');
            if (duplicate) {
                alertBox.innerHTML = `<div class="alert alert-danger">An active interview is already scheduled for this application.</div>`;
                return;
            }
            const newInterview = {
                id: `int-${Date.now()}`,
                applicationId: app.id,
                jobId: app.jobId,
                jobTitle: app.jobTitle,
                company: app.company,
                candidateId: app.candidateId,
                candidateName: app.candidateName,
                employerId: user.id,
                date,
                time,
                duration,
                type,
                locationOrLink,
                instructions,
                responseStatus: 'Pending',
                status: 'Scheduled',
                createdAt: today
            };
            interviews.unshift(newInterview);
            saveInterviews(interviews);
            const updatedApps = getApplications().map((a) => {
                if (a.id !== app.id)
                    return a;
                const history = a.statusHistory ? [...a.statusHistory] : [{ status: a.status, date: a.appliedDate }];
                history.push({ status: 'Interview Scheduled', date: today });
                return { ...a, status: 'Interview Scheduled', statusHistory: history };
            });
            saveApplications(updatedApps);
            addNotification(app.candidateId, 'Interview Invitation', `You are invited to an interview for ${app.jobTitle} at ${app.company} on ${date} at ${time}.`);
            alertBox.innerHTML = `<div class="alert alert-success">Interview scheduled and invitation sent.</div>`;
            form.reset();
            renderInterviewsTable();
        });
    }
    renderInterviewsTable();
}
function renderInterviewsTable() {
    if (!user)
        return;
    const tbody = getEl('interviews-tbody');
    if (!tbody)
        return;
    const all = getInterviews();
    const mine = user.role === 'employer'
        ? all.filter((i) => i.employerId === user.id)
        : all.filter((i) => i.candidateId === user.id);
    if (mine.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-muted" style="text-align:center; padding:2rem;">No interviews scheduled yet.</td></tr>`;
        return;
    }
    tbody.innerHTML = mine
        .map((inv) => {
        const statusBadge = inv.status === 'Cancelled'
            ? 'badge-danger'
            : inv.responseStatus === 'Accepted'
                ? 'badge-success'
                : inv.responseStatus === 'Declined'
                    ? 'badge-danger'
                    : 'badge-warning';
        const actionsHtml = user.role === 'employer'
            ? inv.status === 'Scheduled'
                ? `
              <button type="button" class="btn btn-secondary btn-sm edit-int-btn" data-id="${escapeHtml(inv.id)}">Reschedule</button>
              <button type="button" class="btn btn-danger btn-sm cancel-int-btn" data-id="${escapeHtml(inv.id)}">Cancel</button>
            `
                : `<span class="text-muted">Closed</span>`
            : inv.status === 'Scheduled' && inv.responseStatus === 'Pending'
                ? `
              <button type="button" class="btn btn-primary btn-sm accept-int-btn" data-id="${escapeHtml(inv.id)}">Accept</button>
              <button type="button" class="btn btn-danger btn-sm decline-int-btn" data-id="${escapeHtml(inv.id)}">Decline</button>
            `
                : `<span class="text-muted">${escapeHtml(inv.responseStatus ?? inv.status)}</span>`;
        return `
        <tr>
          <td><strong>${escapeHtml(inv.jobTitle)}</strong><br/><span class="text-muted" style="font-size:0.82rem;">${escapeHtml(inv.company)}</span></td>
          <td>${escapeHtml(inv.candidateName)}</td>
          <td>${escapeHtml(inv.date)} at ${escapeHtml(inv.time)}<br/><span class="text-muted" style="font-size:0.82rem;">${escapeHtml(inv.duration ?? '45 mins')}</span></td>
          <td>${escapeHtml(inv.type)}<br/><span class="text-muted" style="font-size:0.82rem;">${escapeHtml(inv.locationOrLink)}</span></td>
          <td><span class="badge ${statusBadge}">${escapeHtml(inv.status === 'Cancelled' ? 'Cancelled' : inv.responseStatus ?? 'Pending')}</span></td>
          <td style="display:flex; gap:0.4rem; flex-wrap:wrap;">${actionsHtml}</td>
        </tr>
      `;
    })
        .join('');
    tbody.querySelectorAll('.edit-int-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const inv = getInterviews().find((i) => i.id === btn.dataset.id && i.employerId === user.id);
            if (!inv)
                return;
            const editIdInput = getEl('int-edit-id');
            const dateInput = getEl('int-date');
            const timeInput = getEl('int-time');
            const durInput = getEl('int-duration');
            const typeSelect = getEl('int-type');
            const locInput = getEl('int-location');
            const instInput = getEl('int-instructions');
            const cancelBtn = getEl('int-cancel-edit-btn');
            const titleEl = getEl('schedule-form-title');
            const submitBtn = getEl('int-submit-btn');
            if (editIdInput)
                editIdInput.value = inv.id;
            if (dateInput)
                dateInput.value = inv.date;
            if (timeInput)
                timeInput.value = inv.time;
            if (durInput)
                durInput.value = inv.duration ?? '45 mins';
            if (typeSelect)
                typeSelect.value = inv.type;
            if (locInput)
                locInput.value = inv.locationOrLink;
            if (instInput)
                instInput.value = inv.instructions ?? '';
            cancelBtn?.classList.remove('hidden');
            if (titleEl)
                titleEl.textContent = `Reschedule Interview: ${inv.candidateName}`;
            if (submitBtn)
                submitBtn.textContent = 'Save Changes';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
    tbody.querySelectorAll('.cancel-int-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const updated = getInterviews().map((inv) => {
                if (inv.id !== btn.dataset.id || inv.employerId !== user.id)
                    return inv;
                addNotification(inv.candidateId, 'Interview Cancelled', `Your interview for ${inv.jobTitle} at ${inv.company} on ${inv.date} was cancelled.`);
                return { ...inv, status: 'Cancelled' };
            });
            saveInterviews(updated);
            renderInterviewsTable();
        });
    });
    const handleCandidateResponse = (id, response) => {
        const updated = getInterviews().map((inv) => {
            if (inv.id !== id || inv.candidateId !== user.id)
                return inv;
            addNotification(inv.employerId, `Interview ${response}`, `${inv.candidateName} ${response.toLowerCase()} the interview for ${inv.jobTitle} on ${inv.date}.`);
            return { ...inv, responseStatus: response };
        });
        saveInterviews(updated);
        renderInterviewsTable();
    };
    tbody.querySelectorAll('.accept-int-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            if (btn.dataset.id)
                handleCandidateResponse(btn.dataset.id, 'Accepted');
        });
    });
    tbody.querySelectorAll('.decline-int-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            if (btn.dataset.id)
                handleCandidateResponse(btn.dataset.id, 'Declined');
        });
    });
}
