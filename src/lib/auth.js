import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { getMongoClient } from "./mongodb.js";

// Shared, reusable client (see src/lib/mongodb.js). It is connected once and
// never closed by application code; a closed cached client is replaced.
const client = getMongoClient();
export const mongoClient = client;
const db = client.db(process.env.MONGODB_DB_NAME || "BikriNest");

const baseURL = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/$/, "");

export const auth = betterAuth({
  // Passing `client` would enable the adapter's withTransaction wrapper, whose
  // internal retries amplify Atlas primary-election windows. Auth flows here
  // need no multi-document transactions, so run on the shared connection.
  database: mongodbAdapter(db, { client, transaction: false }),
  baseURL,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },
  hooks: {
    // Server-side password complexity (frontend validates too): direct API
    // sign-ups must also use >=6 chars with upper + lower case letters.
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const pw = ctx.body?.password;
        if (typeof pw !== "string" || pw.length < 6 || !/[A-Z]/.test(pw) || !/[a-z]/.test(pw)) {
          throw new APIError("BAD_REQUEST", {
            message: "Password must be at least 6 characters and include at least one uppercase and one lowercase letter",
          });
        }
      }
    }),
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "15m",
      },
    }),
  ],
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: true,
      },
      sellerStatus: {
        type: "string",
        required: false,
        defaultValue: null,
        input: false,
      },
      businessName: {
        type: "string",
        required: false,
        input: true,
      },
      businessDescription: {
        type: "string",
        required: false,
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      address: {
        type: "string",
        required: false,
        input: true,
      },
      isBanned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      // NOTE: `wishlist` is intentionally not a Better Auth field. It is a
      // marketplace field on the same user document, managed only by the
      // Express API ($addToSet/$pull) and returned by GET /api/users/me.
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Admin is never selectable at public registration; only Buy/Sell.
          const allowedRoles = ["user", "seller"];
          const role = allowedRoles.includes(user.role) ? user.role : "user";
          return {
            data: {
              ...user,
              role,
              sellerStatus: role === "seller" ? "pending" : null,
              isBanned: false,
            },
          };
        },
      },
    },
  },
});
