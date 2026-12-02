export const ARRIVAL_KEY = 'arrived-by-run-about';
const FLAG_LIFETIME_MS = 5000;

// The browser can throw on storage access (private modes, blocked storage), and navigation must still work.
export function markArrival() {
  try {
    sessionStorage.setItem(ARRIVAL_KEY, String(Date.now()));
  } catch {}
}

export function takeArrival(): boolean {
  try {
    const stored = sessionStorage.getItem(ARRIVAL_KEY);
    sessionStorage.removeItem(ARRIVAL_KEY);
    if (stored === null) return false;
    const age = Date.now() - Number(stored);
    // A navigation that was cancelled leaves a flag behind; an old or unreadable one must not pull focus later.
    return age >= 0 && age <= FLAG_LIFETIME_MS;
  } catch {
    return false;
  }
}
