/**
 * Patches global fetch so API client requests use base URL and Bearer token.
 * Call once at app startup (e.g. in AuthProvider).
 */
import { getAuthToken } from "./auth-store";

const getBaseUrl = () => {
  if (typeof process !== "undefined" && process.env?.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  return "http://localhost:8080";
};

export function installAuthFetch(): void {
  const baseUrl = getBaseUrl().replace(/\/$/, "");
  const originalFetch = globalThis.fetch;

  globalThis.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    let url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (url.startsWith("/")) {
      url = `${baseUrl}${url}`;
    }
    const headers = new Headers(init?.headers);
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    const token = getAuthToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return originalFetch(url, { ...init, headers });
  };
}
