import { getCurrentUser } from './storage.js';
export function getEl(id) {
    return document.getElementById(id);
}
export function getQueryParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name) ?? '';
}
export function escapeHtml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
export function getDashboardUrlForRole(role) {
    switch (role) {
        case 'candidate':
            return 'candidate-dashboard.html';
        case 'employer':
            return 'employer-dashboard.html';
        case 'admin':
            return 'admin-dashboard.html';
    }
}
export function enforceRoleGuard(allowedRole) {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return false;
    }
    if (user.role !== allowedRole) {
        window.location.href = getDashboardUrlForRole(user.role);
        return false;
    }
    return true;
}
