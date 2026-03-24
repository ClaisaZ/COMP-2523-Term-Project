import type { DbClient } from "./db/client";
import { and, eq } from "drizzle-orm";
import { usersTable } from "./db/schema";

export interface SignupInput {
  fullName: string;
  email: string;
  password: string;
}

export interface SigninInput {
  email: string;
  password: string;
}

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
}

export class AuthService {
  constructor(private readonly db: DbClient) {}

  async signup(input: SignupInput): Promise<AuthUser> {
    const email = input.email.trim().toLowerCase();

    const existingUser = await this.db.query.usersTable.findFirst({
      where: eq(usersTable.email, email),
    });

    if (existingUser) {
      throw new Error("User already exists.");
    }

    const [insertedUser] = await this.db
      .insert(usersTable)
      .values({
        fullName: input.fullName.trim(),
        email,
        password: input.password.trim(),
      })
      .returning({
        id: usersTable.id,
        fullName: usersTable.fullName,
        email: usersTable.email,
      });

    if (!insertedUser) {
      throw new Error("Failed to create user.");
    }

    return insertedUser;
  }

  async signin(input: SigninInput): Promise<AuthUser> {
    const email = input.email.trim().toLowerCase();
    const password = input.password.trim();

    const user = await this.db.query.usersTable.findFirst({
      columns: {
        id: true,
        fullName: true,
        email: true,
      },
      where: and(
        eq(usersTable.email, email),
        eq(usersTable.password, password),
      ),
    });

    if (!user) {
      throw new Error("Invalid email or password.");
    }

    return user;
  }
}