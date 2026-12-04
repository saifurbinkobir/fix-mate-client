import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const mongodbUri = process.env.MONGODB_URI;

if (!mongodbUri) {
  throw new Error("MONGODB_URI is not configured");
}

// The public URL of this app. It is also the JWT issuer and audience, and the
// Express server verifies tokens against the same value.
const betterAuthUrl = process.env.BETTER_AUTH_URL || "http://localhost:3000";

const client = new MongoClient(mongodbUri);
const db = client.db("fixmate");

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

if (!googleClientId || !googleClientSecret) {
  throw new Error("Google authentication credentials are not configured");
}

export const auth = betterAuth({
  baseURL: betterAuthUrl,
  trustedOrigins: [betterAuthUrl],
  database: mongodbAdapter(db, {
    client,
  }),
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "customer", input: true },
      phone: { type: "string", required: false, input: false },
      area: { type: "string", required: false, input: false },
      bio: { type: "string", required: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Admin accounts must be seeded manually, never created from this form.
        before: async (user) => ({
          data: {
            ...user,
            role: user.role === "technician" ? "technician" : "customer",
          },
        }),
      },
    },
  },
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: { clientId: googleClientId, clientSecret: googleClientSecret },
  },
  plugins: [
    // Adds GET /api/auth/token (a JWT for the Express API) and /api/auth/jwks
    // (the public key the Express server uses to verify it).
    jwt({
      jwt: {
        issuer: betterAuthUrl,
        audience: betterAuthUrl,
        expirationTime: "1h",
        // The payload must carry the fields the Express middleware needs.
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }),
      },
    }),
  ],
});
