import { createServerFn } from "@tanstack/react-start";
import type { SigninInput, SignupInput } from "#/dal/AuthService";

export const signup = createServerFn({ method: "POST" })
  .inputValidator((input: SignupInput) => input)
  .handler(async ({ data, context }) => {
    return context.authService.signup(data);
  });

export const signin = createServerFn({ method: "POST" })
  .inputValidator((input: SigninInput) => input)
  .handler(async ({ data, context }) => {
    return context.authService.signin(data);
  });