/**
 * Axios instance for the API client. Base URL and JWT are applied here.
 * Used by the orval-generated api.ts via the custom mutator.
 */
import axios, { type AxiosRequestConfig } from "axios";

import { getAuthToken, getOnUnauthorized } from "@/src/auth/auth-store";

function getBaseUrl(): string {
  if (typeof process !== "undefined" && process.env?.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, "");
  }
  return "http://localhost:8080/api/v1";
}

export const apiClient = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (r) => r,
  (e) => {
    if (axios.isAxiosError(e)) {
      if (e.response?.status === 401) {
        getOnUnauthorized()?.();
      }
      if (e.response?.data) {
        const msg = (e.response.data as { error?: string }).error ?? e.message;
        return Promise.reject(new Error(msg));
      }
    }
    return Promise.reject(e);
  },
);

/**
 * Custom mutator for orval: runs the request through our axios instance
 * so base URL and JWT are applied. Orval expects this signature.
 */
export async function customInstance<T>(
  config: AxiosRequestConfig,
): Promise<{ data: T; status: number; headers: Headers }> {
  const response = await apiClient.request<T>(config);
  return {
    data: response.data,
    status: response.status,
    headers: response.headers as unknown as Headers,
  };
}

/** Default export for orval mutator resolution. */
export default customInstance;
