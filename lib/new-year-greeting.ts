export const NEW_YEAR_GREETING_ENABLED = true;
export const NEW_YEAR_GREETING_KEY = "excella-web-ny-2027-v1";

export const NEW_YEAR_START_IST_MS = Date.parse("2027-01-01T00:00:00+05:30");
export const NEW_YEAR_END_IST_MS = Date.parse("2027-01-07T23:59:59.999+05:30");

export function isNewYearGreetingActive(now: Date = new Date()): boolean {
  if (!NEW_YEAR_GREETING_ENABLED) return false;
  const ts = now.getTime();
  return ts >= NEW_YEAR_START_IST_MS && ts <= NEW_YEAR_END_IST_MS;
}

export function getSafeSessionStorage(): Pick<Storage, "getItem" | "setItem"> | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function claimNewYearGreeting(
  storage: Pick<Storage, "getItem" | "setItem"> | null | undefined,
  key: string = NEW_YEAR_GREETING_KEY,
): boolean {
  if (!storage) return true;
  try {
    if (storage.getItem(key)) return false;
    storage.setItem(key, "seen");
  } catch {
    // Restricted storage must never prevent entry to the website.
  }
  return true;
}
