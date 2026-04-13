import { createServerFn } from "@tanstack/react-start";
import type { CreateJokeInput, DeleteJokeInput, VoteJokeInput } from "#/types";
import { ensureSession, getSession } from "#/lib/auth.functions";

export const getJokes = createServerFn({ method: "GET" }).handler(
  async ({ context }) => {
    const session = await getSession();
    const currentUserId = session?.user?.id ?? null;

    return context.jokeService.getJokes(currentUserId);
  },
);

export const createJoke = createServerFn({ method: "POST" })
  .inputValidator((input: CreateJokeInput) => input)
  .handler(async ({ data, context }) => {
    const session = await ensureSession();

    return context.jokeService.createJoke(data, session.user.id);
  });

export const voteJoke = createServerFn({ method: "POST" })
  .inputValidator((input: VoteJokeInput) => input)
  .handler(async ({ data, context }) => {
    const session = await ensureSession();

    return context.jokeService.voteJoke(data, session.user.id);
  });

export const deleteJoke = createServerFn({ method: "POST" })
  .inputValidator((input: DeleteJokeInput) => input)
  .handler(async ({ data, context }) => {
    const session = await ensureSession();

    return context.jokeService.deleteJoke(data, session.user.id);
  });