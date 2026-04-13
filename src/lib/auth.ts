import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { dbConnection } from "#/dal/db/client";
import * as schema from "#/dal/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(dbConnection(), {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
  },
  plugins: [tanstackStartCookies()],
});