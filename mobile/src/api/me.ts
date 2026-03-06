/**
 * GET /me and GET /me/checkout (current user and Lemon Squeezy checkout URL).
 */
import { apiClient } from "./axios-instance";

export type MeUser = {
  id: string;
  email: string;
  tier: string;
};

export type CheckoutResponse = {
  url: string;
};

export async function getMe(): Promise<MeUser> {
  const { data } = await apiClient.get<MeUser>("/me");
  return data;
}

export async function getCheckoutUrl(plan: "pro"): Promise<string> {
  const { data } = await apiClient.get<CheckoutResponse>("/me/checkout", {
    params: { plan },
  });
  return data.url;
}
