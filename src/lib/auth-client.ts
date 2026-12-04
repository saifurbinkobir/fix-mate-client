import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

import type { auth } from "@/lib/auth";

export const authClient = createAuthClient({
  // The auth API is served by this same Next.js application.
  plugins: [
    // Gives TypeScript the extra user fields (role, phone, area, bio).
    inferAdditionalFields<typeof auth>(),
    // Adds authClient.token(), which returns the JWT for the Express API.
    jwtClient(),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;
