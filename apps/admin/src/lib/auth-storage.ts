import { ADMIN_ACCESS_TOKEN_COOKIE } from "./auth-cookie-name";

const KEY = ADMIN_ACCESS_TOKEN_COOKIE;

/** Cookie lifetime for middleware redirects; JWT expiry is enforced by the API. */
const COOKIE_MAX_AGE_SEC = 60 * 60 * 12;

function setAuthCookie(token: string): void {
  const enc = encodeURIComponent(token);
  document.cookie = `${ADMIN_ACCESS_TOKEN_COOKIE}=${enc};path=/;max-age=${COOKIE_MAX_AGE_SEC};SameSite=Lax`;
}

function clearAuthCookie(): void {
  document.cookie = `${ADMIN_ACCESS_TOKEN_COOKIE}=;path=/;max-age=0;SameSite=Lax`;
}

function readCookieToken(): string | null {
  const parts = document.cookie.split("; ").find((c) => c.startsWith(`${ADMIN_ACCESS_TOKEN_COOKIE}=`));
  if (!parts) return null;
  return decodeURIComponent(parts.slice(ADMIN_ACCESS_TOKEN_COOKIE.length + 1));
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  let t = sessionStorage.getItem(KEY);
  if (!t) {
    t = readCookieToken();
    if (t) sessionStorage.setItem(KEY, t);
  }
  return t;
}

export function setAccessToken(token: string): void {
  sessionStorage.setItem(KEY, token);
  setAuthCookie(token);
}

export function clearAccessToken(): void {
  sessionStorage.removeItem(KEY);
  clearAuthCookie();
}
