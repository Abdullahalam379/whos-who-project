import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import * as schema from "./schema";
import { sendAuthEmail } from "./email";

const google = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET } } : {};
export const auth = betterAuth({
  appName: "Who's Who Pakistan",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET || (process.env.NODE_ENV === "development" ? "development-only-secret-change-this-before-deploying-123456" : undefined),
  database: drizzleAdapter(db, { provider: "sqlite", schema }),
  trustedOrigins: [process.env.BETTER_AUTH_URL || "http://localhost:3000", ...(process.env.NODE_ENV === "development" ? ["http://localhost:3000", "http://localhost:3001"] : [])],
  user: { additionalFields: { role: { type: "string", required: false, defaultValue: "member", input: false } } },
  emailAndPassword: {
    enabled: true, requireEmailVerification: true, revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => sendAuthEmail(user.email, "Reset your password", url, "Reset your password"),
  },
  emailVerification: {
    sendOnSignUp: true, sendOnSignIn: true, autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => sendAuthEmail(user.email, "Verify your email", url, "Verify your email address"),
  },
  socialProviders: google,
  advanced: { useSecureCookies: process.env.NODE_ENV === "production" },
});
