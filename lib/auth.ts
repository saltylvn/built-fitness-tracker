import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { pool } from "./db";
import { MAX_USERS } from "./limits";

export const auth = betterAuth({
  database: pool,
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      prompt: "select_account",
    },
  },
  // Built never calls Google on the user's behalf after sign-in, so Google's tokens are
  // encrypted at rest (with BETTER_AUTH_SECRET) rather than stored as plain text.
  account: { encryptOAuthTokens: true },
  session: {
    expiresIn: 60 * 60 * 24 * 90, // 90 days: older users shouldn't have to sign in often
    updateAge: 60 * 60 * 24,
  },
  databaseHooks: {
    user: {
      create: {
        // Friendly check; the database trigger (002_app.sql) is the real limit.
        before: async (user) => {
          const { rows } = await pool.query<{ count: string }>('select count(*) from "user"');
          if (Number(rows[0]?.count ?? 0) >= MAX_USERS) {
            throw new APIError("FORBIDDEN", { message: "Built is full right now." });
          }
          return { data: user };
        },
      },
    },
  },
  plugins: [nextCookies()], // must stay last
});
