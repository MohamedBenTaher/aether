/**
 * Minimal auth token store for API client.
 * Set by auth context; read by axios instance to add Authorization header.
 * Optional callback for 401 so auth context can clear session without circular deps.
 */
let token: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function getAuthToken(): string | null {
  return token;
}

export function setAuthToken(t: string | null): void {
  token = t;
}

export function setOnUnauthorized(cb: (() => void) | null): void {
  onUnauthorized = cb;
}

export function getOnUnauthorized(): (() => void) | null {
  return onUnauthorized;
}
