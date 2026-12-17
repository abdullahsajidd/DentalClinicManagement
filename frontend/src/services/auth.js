const STORAGE_KEY = "brightsmile_staff_session";
const DEFAULT_SESSION = { signedIn: true, staffName: "Reception Desk" };

let memorySession = null;

function readStoredSession() {
  try {
    const rawSession = window.localStorage.getItem(STORAGE_KEY);
    if (!rawSession) {
      return memorySession;
    }
    return JSON.parse(rawSession);
  } catch {
    return memorySession;
  }
}

function writeStoredSession(session) {
  memorySession = session;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Keep the in-memory session when browser storage is unavailable.
  }
}

export function getStaffSession() {
  const stored = readStoredSession();

  if (stored && typeof stored === "object" && typeof stored.signedIn === "boolean") {
    return {
      signedIn: stored.signedIn,
      staffName: stored.staffName || DEFAULT_SESSION.staffName,
    };
  }

  return { ...DEFAULT_SESSION };
}

export function isSignedIn() {
  return getStaffSession().signedIn === true;
}

export function signIn(staffName = DEFAULT_SESSION.staffName) {
  const session = { signedIn: true, staffName };
  writeStoredSession(session);
  return session;
}

export function signOut() {
  const { staffName } = getStaffSession();
  const session = { signedIn: false, staffName };
  writeStoredSession(session);
  return session;
}
