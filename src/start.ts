import { createMiddleware, createStart } from "@tanstack/react-start";
import { JokeService } from "#/dal/JokeService";
import { dbConnection } from "#/dal/db/client";
import { AuthService } from "#/dal/AuthService";

const jokeServiceMiddleware = createMiddleware({ type: "request" }).server(
  async ({ next }) => {
    const jokeService = new JokeService(dbConnection());
    const authService = new AuthService(dbConnection());
    return next({
      context: {
        jokeService,
        authService,
      },
    });
  },
);

export const startInstance = createStart(() => ({
  requestMiddleware: [jokeServiceMiddleware],
}));
