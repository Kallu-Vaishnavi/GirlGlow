/**
 * Client-side input validation and non-plaintext credential verification helpers.
 * Note: Frontend-only storefront; no backend authentication server is connected.
 */

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmail(raw: string): boolean {
  return EMAIL_REGEX.test(normalizeEmail(raw));
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Enter a password' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  tone: 'neutral' | 'blush' | 'lavender' | 'sage';
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return { score: 0, label: 'Enter a password', tone: 'neutral' };
  }
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', tone: 'blush' };
  if (score === 2) return { score: 2, label: 'Fair', tone: 'lavender' };
  if (score === 3) return { score: 3, label: 'Good', tone: 'lavender' };
  return { score: 4, label: 'Strong', tone: 'sage' };
}

/**
 * Synchronous deterministic non-reversible hash for local credential comparison.
 * Avoids storing plaintext passwords anywhere in browser storage.
 */
export function computeCredentialDigest(email: string, password: string): string {
  const input = `gg_v1::${normalizeEmail(email)}::${password}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= (code + i) & 0xff;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const partA = (h1 >>> 0).toString(16).padStart(8, '0');
  const partB = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${partA}${partB}`;
}

export interface LocalAccountVerifier {
  name: string;
  email: string;
  digest: string;
  memberSince: string;
}

const SESSION_ACCOUNTS_KEY = 'girlglow_session_accounts_v1';

// Showcase preview profile (ananya.rao@girlglow.in / Glow@2026) — verified only by digest
const SEED_ACCOUNT: LocalAccountVerifier = {
  name: 'Ananya Rao',
  email: 'ananya.rao@girlglow.in',
  digest: computeCredentialDigest('ananya.rao@girlglow.in', 'Glow@2026'),
  memberSince: 'March 2025',
};

export function readSessionAccounts(): LocalAccountVerifier[] {
  try {
    const raw = window.sessionStorage.getItem(SESSION_ACCOUNTS_KEY);
    if (!raw) return [SEED_ACCOUNT];
    const parsed = JSON.parse(raw) as LocalAccountVerifier[];
    const hasSeed = parsed.some((a) => a.email === SEED_ACCOUNT.email);
    return hasSeed ? parsed : [SEED_ACCOUNT, ...parsed];
  } catch {
    return [SEED_ACCOUNT];
  }
}

export function saveSessionAccount(account: LocalAccountVerifier): void {
  try {
    const existing = readSessionAccounts().filter(
      (a) => normalizeEmail(a.email) !== normalizeEmail(account.email)
    );
    window.sessionStorage.setItem(
      SESSION_ACCOUNTS_KEY,
      JSON.stringify([account, ...existing])
    );
  } catch {
    // Ignore restricted sessionStorage errors
  }
}

const ADMIN_SESSION_KEY = 'girlglow_admin_session_v1';
const ADMIN_EMAIL = 'admin@girlglow.in';
const ADMIN_DIGEST = computeCredentialDigest(ADMIN_EMAIL, 'AtelierAdmin@2026');

export function verifyAdminCredentials(email: string, password: string): boolean {
  return (
    normalizeEmail(email) === ADMIN_EMAIL &&
    computeCredentialDigest(email, password) === ADMIN_DIGEST
  );
}

export function readAdminSession(): boolean {
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'active';
  } catch {
    return false;
  }
}

export function writeAdminSession(active: boolean): void {
  try {
    if (active) {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'active');
    } else {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignore restricted storage errors
  }
}
