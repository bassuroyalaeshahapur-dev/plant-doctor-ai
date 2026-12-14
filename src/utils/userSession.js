/**
 * userSession.js
 * Central user-scoping and in-memory session manager so every signed-in
 * account (email/phone) and Guest mode keeps isolated localStorage data.
 */

let activeUserKey = null;

/**
 * Normalize a signed-in user object into a deterministic storage key segment.
 * Guest mode always maps to "guest"; authenticated accounts use lowercased trimmed identifier.
 *
 * @param {{ identifier?: string, isGuest?: boolean } | string | null | undefined} user
 * @returns {string}
 */
export function normalizeUserKey(user) {
  if (!user) return 'guest';

  if (typeof user === 'string') {
    const trimmed = user.trim().toLowerCase();
    if (!trimmed || trimmed === 'guest') return 'guest';
    return trimmed.replace(/[^a-z0-9@._+-]/g, '_');
  }

  if (user.isGuest) return 'guest';
  const rawId = String(user.identifier || '').trim().toLowerCase();
  if (!rawId || rawId === 'guest') return 'guest';
  return rawId.replace(/[^a-z0-9@._+-]/g, '_');
}

/**
 * Set the active session user key in memory upon sign in / guest login.
 */
export function setActiveUserKey(userOrKey) {
  activeUserKey = normalizeUserKey(userOrKey);
  return activeUserKey;
}

/**
 * Read the active session user key (defaults to 'guest' if unset).
 */
export function getActiveUserKey() {
  return activeUserKey || 'guest';
}

/**
 * Clear the active in-memory session state upon sign out.
 */
export function clearActiveUserSession() {
  activeUserKey = null;
}

/**
 * Return user-scoped localStorage key for Leaf Scans & history.
 */
export function getUserScansStorageKey(userKey) {
  const normalized = userKey ? normalizeUserKey(userKey) : getActiveUserKey();
  return `plantDoctor_${normalized}_scans`;
}

/**
 * Return user-scoped localStorage key for Daily Task completion state.
 */
export function getUserTasksStorageKey(userKey) {
  const normalized = userKey ? normalizeUserKey(userKey) : getActiveUserKey();
  return `plantDoctor_${normalized}_tasks`;
}
