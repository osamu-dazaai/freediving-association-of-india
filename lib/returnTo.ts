/**
 * Where to go after signing in. Sign-in always lands on /dashboard, so a page
 * that needs an account (a competition link, say) remembers itself here
 * first. Only /comp/ paths are accepted, so this cannot become an open
 * redirect.
 */
const KEY = "fai_return_to";
const ALLOWED = /^\/comp\/[a-z0-9-]+(\/[a-z]+)?$/;

export function rememberReturn(path: string): void {
  if (typeof window !== "undefined" && ALLOWED.test(path)) window.localStorage.setItem(KEY, path);
}

/** The remembered path (cleared once read), or the fallback. */
export function takeReturn(fallback = "/dashboard"): string {
  if (typeof window === "undefined") return fallback;
  const p = window.localStorage.getItem(KEY);
  window.localStorage.removeItem(KEY);
  return p && ALLOWED.test(p) ? p : fallback;
}
