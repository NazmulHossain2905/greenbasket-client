import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

const isProd = process.env.NODE_ENV === "production";
const client = new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/greenbasket");
const db = client.db(process.env.DB_NAME || "greenbasket");

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
const googleConfigured =
  googleClientId && googleClientSecret && !googleClientId.includes("your_") && !googleClientSecret.includes("your_");

const assertStrongPassword = (password: unknown) => {
  const value = typeof password === "string" ? password : "";
  const errors: string[] = [];
  if (value.length < 6) errors.push("Password must be at least 6 characters long");
  if (!/[A-Z]/.test(value)) errors.push("Password must contain at least one uppercase letter");
  if (!/[a-z]/.test(value)) errors.push("Password must contain at least one lowercase letter");
  if (errors.length) throw new APIError("BAD_REQUEST", { message: errors.join(" ") });
};

export const auth = betterAuth({
  appName: "GreenBasket",
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  basePath: "/api/auth",
  trustedOrigins: [process.env.BETTER_AUTH_URL || "http://localhost:3000"],
  database: mongodbAdapter(db, { client }),

  // MongoDB generates ObjectId _id values compatible with the backend's Mongoose models.
  advanced: {
    database: { generateId: false },
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: isProd ? "none" : "lax",
      secure: isProd,
      path: "/",
    },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
    autoSignIn: false, // registration redirects to Login per the assignment spec
    revokeSessionsOnPasswordReset: true,
    // No email provider is in the mandated stack. In development, log the token
    // for local handover; in production, wire an email provider here instead.
    sendResetPassword: async ({ user, token }) => {
      if (!isProd) console.log(`[dev] Password reset token for ${user.email}: ${token}`);
    },
  },

  socialProviders: googleConfigured
    ? {
        google: {
          clientId: googleClientId!,
          clientSecret: googleClientSecret!,
          prompt: "select_account",
        },
      }
    : {},

  user: {
    modelName: "users",
    fields: { image: "photo" },
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "customer", input: true },
      managerStatus: { type: "string", required: false, defaultValue: "none", input: false },
      isActive: { type: "boolean", required: false, defaultValue: true, input: false },
      assignedStore: { type: "string", required: false, input: false },
      phone: { type: "string", required: false, defaultValue: "", input: true },
      address: { type: "string", required: false, defaultValue: "", input: true },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email" || ctx.path === "/reset-password") {
        const body = (ctx.body || {}) as Record<string, unknown>;
        assertStrongPassword(body.password ?? body.newPassword);
      }
    }),
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const role = (user as { role?: string }).role || "customer";
          if (!["customer", "storeManager"].includes(role)) {
            throw new APIError("BAD_REQUEST", { message: "Role must be customer or storeManager" });
          }
          const isManager = role === "storeManager";
          return {
            data: {
              ...user,
              role,
              // status/managerStatus/isActive must be explicit: BetterAuth writes
              // through the Mongo adapter, so Mongoose schema defaults never run.
              status: "active",
              managerStatus: isManager ? "pending" : "none",
              isActive: !isManager,
              assignedStore: null,
            },
          };
        },
      },
    },
  },

  rateLimit: {
    enabled: true,
    window: 60,
    max: 60,
    customRules: {
      "/sign-in/email": { window: 900, max: 30 },
      "/sign-up/email": { window: 900, max: 20 },
      "/request-password-reset": { window: 900, max: 10 },
    },
  },

  // jwt() issues short-lived JWTs at GET /api/auth/token and publishes public
  // keys at GET /api/auth/jwks so the Express backend can verify them with jose.
  plugins: [jwt(), nextCookies()],
  telemetry: { enabled: false },
});
