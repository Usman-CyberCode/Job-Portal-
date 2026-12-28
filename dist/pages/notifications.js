import { initNavbar } from '../components/navbar.js';
import { escapeHtml, getEl } from '../utils/dom.js';
import { getCurrentUser, getNotifications, saveNotifications } from '../utils/storage.js';
const user = getCurrentUser();
if (!user) {
    window.location.href = 'login.html';
}
else {
    initNavbar('notifications');
    renderNotifications();
}
function renderNotifications() {
    if (!user)
        return;
    const listEl = getEl('notifications-list');
    const summaryEl = getEl('notif-summary');
    const markAllBtn = getEl('mark-all-read-btn');
    const all = getNotifications();
    const mine = all.filter((n) => n.userId === user.id);
    const unreadCount = mine.filter((n) => !n.read).length;
    if (summaryEl) {
        summaryEl.textContent = `You have ${unreadCount} unread ${unreadCount === 1 ? 'notification' : 'notifications'}.`;
    }
    markAllBtn?.addEventListener('click', () => {
        const updated = getNotifications().map((n) => (n.userId === user.id ? { ...n, read: true } : n));
        saveNotifications(updated);
        initNavbar('notifications');
        renderNotifications();
    });
    if (!listEl)
        return;
    if (mine.length === 0) {
        listEl.innerHTML = `
      <div class="card" style="text-align:center; padding:2.5rem;">
        <p class="text-muted">No notifications yet.</p>
      </div>
    `;
        return;
    }
    listEl.innerHTML = mine
        .map((n) => `
      <div class="card" style="display:flex; justify-content:space-between; align-items:flex-start; gap:1rem; ${!n.read ? 'border-left:3px solid var(--blue);' : ''}">
        <div>
          <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.25rem;">
            <strong style="color:var(--navy);">${escapeHtml(n.title)}</strong>
            ${!n.read ? '<span class="badge badge-navy">Unread</span>' : '<span class="badge badge-gray">Read</span>'}
          </div>
          <p class="text-muted" style="font-size:0.92rem;">${escapeHtml(n.message)}</p>
          <span class="text-muted" style="font-size:0.8rem;">${escapeHtml(n.createdAt)}</span>
        </div>
        <div style="display:flex; gap:0.5rem; flex-shrink:0;">
          ${!n.read ? `<button type="button" class="btn btn-secondary btn-sm mark-read-btn" data-id="${escapeHtml(n.id)}">Mark Read</button>` : ''}
          <button type="button" class="btn btn-danger btn-sm del-notif-btn" data-id="${escapeHtml(n.id)}">Delete</button>
        </div>
      </div>
    `)
        .join('');
    listEl.querySelectorAll('.mark-read-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const updated = getNotifications().map((n) => (n.id === btn.dataset.id ? { ...n, read: true } : n));
            saveNotifications(updated);
            initNavbar('notifications');
            renderNotifications();
        });
    });
    listEl.querySelectorAll('.del-notif-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const updated = getNotifications().filter((n) => n.id !== btn.dataset.id);
            saveNotifications(updated);
            initNavbar('notifications');
            renderNotifications();
        });
    });
}
