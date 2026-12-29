import { getEl, getDashboardUrlForRole, escapeHtml } from '../utils/dom.js';
import { getCompareJobIds, getCurrentUser, getNotifications, setCurrentUser } from '../utils/storage.js';
export function initNavbar(activePage) {
    const navbar = getEl('main-navbar');
    const navToggle = getEl('nav-toggle');
    const navLinks = getEl('nav-links');
    const navActions = getEl('nav-actions');
    if (navToggle && navbar) {
        navToggle.addEventListener('click', () => {
            navbar.classList.toggle('open');
        });
    }
    const user = getCurrentUser();
    if (navLinks) {
        const compareCount = getCompareJobIds().length;
        const links = [
            { href: 'index.html', label: 'Home', key: 'home' },
            { href: 'jobs.html', label: 'Find Jobs', key: 'jobs' },
            { href: 'job-comparison.html', label: compareCount > 0 ? `Compare (${compareCount})` : 'Compare', key: 'compare' }
        ];
        if (user?.role === 'candidate') {
            links.push({ href: 'applications.html', label: 'Applications', key: 'applications' });
            links.push({ href: 'interviews.html', label: 'Interviews', key: 'interviews' });
            links.push({ href: 'candidate-dashboard.html', label: 'Dashboard', key: 'dashboard' });
        }
        else if (user?.role === 'employer') {
            links.push({ href: 'post-job.html', label: 'Post a Job', key: 'post-job' });
            links.push({ href: 'interviews.html', label: 'Interviews', key: 'interviews' });
            links.push({ href: 'employer-dashboard.html', label: 'Dashboard', key: 'dashboard' });
        }
        else if (user?.role === 'admin') {
            links.push({ href: 'admin-dashboard.html', label: 'Admin Panel', key: 'dashboard' });
        }
        if (user) {
            const unread = getNotifications().filter((n) => n.userId === user.id && !n.read).length;
            links.push({
                href: 'notifications.html',
                label: unread > 0 ? `Notifications (${unread})` : 'Notifications',
                key: 'notifications'
            });
        }
        navLinks.innerHTML = links
            .map((link) => `<a href="${link.href}" class="nav-link ${activePage === link.key ? 'active' : ''}">${link.label}</a>`)
            .join('');
    }
    if (navActions) {
        if (user) {
            const dashUrl = getDashboardUrlForRole(user.role);
            navActions.innerHTML = `
        <a href="${dashUrl}" class="btn btn-secondary btn-sm">${escapeHtml(user.name)} (${user.role})</a>
        <button id="logout-btn" class="btn btn-outline-navy btn-sm" type="button">Logout</button>
      `;
            const logoutBtn = getEl('logout-btn');
            logoutBtn?.addEventListener('click', () => {
                setCurrentUser(null);
                window.location.href = 'index.html';
            });
        }
        else {
            navActions.innerHTML = `
        <a href="login.html" class="btn btn-secondary btn-sm">Login</a>
        <a href="register.html" class="btn btn-primary btn-sm">Register</a>
      `;
        }
    }
}
