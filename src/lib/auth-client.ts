import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // The auth API is served by this same Next.js application.
});

export const { signIn, signUp, signOut, useSession } = authClient;
