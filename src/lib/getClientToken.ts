import { authClient } from "@/lib/auth-client";

/**
 * Returns `Authorization: Bearer <short-lived BetterAuth JWT>` for Express API
 * calls, or null when there is no active session (public browsing).
 * The JWT is fetched fresh on demand; nothing is stored in localStorage.
 */
export const getClientToken = async (): Promise<string | null> => {
  const { data, error } = await authClient.token({ query: {} });
  if (error) return null;
  return data?.token ? `Bearer ${data.token}` : null;
};
