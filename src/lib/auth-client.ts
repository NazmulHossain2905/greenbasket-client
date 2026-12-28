import type { auth } from "@/lib/auth";
import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

// BetterAuth routes live on the Next.js app itself (/api/auth/*).
// Same-origin by default so local and deployed domains both work.
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || undefined,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [inferAdditionalFields<typeof auth>(), jwtClient()],
});

export const { signIn, signUp, signOut, useSession, getSession, requestPasswordReset, resetPassword } = authClient;
