import { initNavbar } from '../components/navbar.js';
import { User, UserRole } from '../types/models.js';
import { getDashboardUrlForRole, getEl } from '../utils/dom.js';
import { getCurrentUser, getUsers, saveUsers, setCurrentUser } from '../utils/storage.js';

initNavbar('auth');

// Redirect if already signed in
const existingUser = getCurrentUser();
if (existingUser) {
  window.location.href = getDashboardUrlForRole(existingUser.role);
}

const authAlert = getEl<HTMLElement>('auth-alert');
const loginForm = getEl<HTMLFormElement>('login-form');
const registerForm = getEl<HTMLFormElement>('register-form');
const regRole = getEl<HTMLSelectElement>('reg-role');
const regCompanyGroup = getEl<HTMLElement>('reg-company-group');

regRole?.addEventListener('change', () => {
  if (!regCompanyGroup) return;
  if (regRole.value === 'employer') {
    regCompanyGroup.classList.remove('hidden');
  } else {
    regCompanyGroup.classList.add('hidden');
  }
});

function setupPasswordToggle(btnId: string, inputId: string): void {
  const btn = getEl<HTMLButtonElement>(btnId);
  const input = getEl<HTMLInputElement>(inputId);
  btn?.addEventListener('click', () => {
    if (!input) return;
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    btn.textContent = isHidden ? 'Hide' : 'Show';
  });
}

setupPasswordToggle('toggle-login-pw', 'login-password');
setupPasswordToggle('toggle-reg-pw', 'reg-password');

loginForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = getEl<HTMLInputElement>('login-email')?.value.trim().toLowerCase() ?? '';
  const password = getEl<HTMLInputElement>('login-password')?.value ?? '';

  const user = getUsers().find((u) => u.email.toLowerCase() === email && u.password === password);
  if (!user) {
    if (authAlert) {
      authAlert.innerHTML = `<div class="alert alert-danger">Invalid email or password. Please try again.</div>`;
    }
    return;
  }

  if (user.status === 'Suspended') {
    if (authAlert) {
      authAlert.innerHTML = `<div class="alert alert-danger">This account has been suspended by an administrator.</div>`;
    }
    return;
  }

  setCurrentUser(user);
  window.location.href = getDashboardUrlForRole(user.role);
});

registerForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const role = (regRole?.value as UserRole) || 'candidate';
  const name = getEl<HTMLInputElement>('reg-name')?.value.trim() ?? '';
  const companyName = getEl<HTMLInputElement>('reg-company')?.value.trim() ?? '';
  const email = getEl<HTMLInputElement>('reg-email')?.value.trim().toLowerCase() ?? '';
  const password = getEl<HTMLInputElement>('reg-password')?.value ?? '';

  const users = getUsers();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    if (authAlert) {
      authAlert.innerHTML = `<div class="alert alert-danger">An account with this email already exists.</div>`;
    }
    return;
  }

  const newUser: User = {
    id: `usr-${Date.now()}`,
    name,
    email,
    password,
    role,
    companyName: role === 'employer' ? companyName || 'Independent Employer' : undefined,
    createdAt: new Date().toISOString().split('T')[0],
    status: 'Active'
  };

  users.push(newUser);
  saveUsers(users);
  setCurrentUser(newUser);
  window.location.href = getDashboardUrlForRole(newUser.role);
});
