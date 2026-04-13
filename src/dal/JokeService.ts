import type {
  CreateJokeInput,
  DeleteJokeInput,
  Joke,
  VoteJokeInput,
} from "#/types";
import { and, eq, sql } from "drizzle-orm";
import type { DbClient } from "./db/client";
import { commentsTable, jokesTable, votesTable } from "./db/schema";

export class JokeService {
  constructor(private readonly db: DbClient) { }

  async getJokes(currentUserId: string | null): Promise<Joke[]> {
    const rows = await this.db.query.jokesTable.findMany({
      with: {
        comments: {
          columns: {
            body: true,
          },
          orderBy: (comment, { asc }) => [asc(comment.createdAt)],
        },
      },
      orderBy: (joke, { asc }) => [asc(joke.createdAt)],
    });

    const jokesWithVotes = await Promise.all(
      rows.map(async (row) => {
        let userVote: 1 | -1 | null = null;

        if (currentUserId) {
          const existingVote = await this.db.query.votesTable.findFirst({
            where: and(
              eq(votesTable.jokeId, row.id),
              eq(votesTable.userId, currentUserId),
            ),
          });

          if (existingVote) {
            userVote = existingVote.value as 1 | -1;
          }
        }

        return {
          id: row.id,
          question: row.question,
          answer: row.answer,
          score: row.score,
          createdByUserId: row.createdByUserId,
          comments: row.comments.map((comment) => comment.body),
          canDelete: currentUserId === row.createdByUserId,
          userVote,
        };
      }),
    );

    return jokesWithVotes;
  }

  async createJoke(input: CreateJokeInput, userId: string): Promise<Joke> {
    const [insertedJoke] = await this.db
      .insert(jokesTable)
      .values({
        question: input.question.trim(),
        answer: input.answer.trim(),
        score: 0,
        createdByUserId: userId,
      })
      .returning({
        id: jokesTable.id,
        question: jokesTable.question,
        answer: jokesTable.answer,
        score: jokesTable.score,
        createdByUserId: jokesTable.createdByUserId,
      });

    if (!insertedJoke) {
      throw new Error("Failed to insert joke.");
    }

    return {
      ...insertedJoke,
      comments: [],
      canDelete: true,
      userVote: null,
    };
  }

  async voteJoke(input: VoteJokeInput, userId: string): Promise<Joke> {
    const existingVote = await this.db.query.votesTable.findFirst({
      where: and(
        eq(votesTable.jokeId, input.id),
        eq(votesTable.userId, userId),
      ),
    });

    if (existingVote) {
      throw new Error("You have already voted on this joke.");
    }

    await this.db.insert(votesTable).values({
      jokeId: input.id,
      userId,
      value: input.delta,
    });

    const [updatedJokeRow] = await this.db
      .update(jokesTable)
      .set({
        score: sql<number>`${jokesTable.score} + ${input.delta}`,
      })
      .where(eq(jokesTable.id, input.id))
      .returning({
        id: jokesTable.id,
        question: jokesTable.question,
        answer: jokesTable.answer,
        score: jokesTable.score,
        createdByUserId: jokesTable.createdByUserId,
      });

    if (!updatedJokeRow) {
      throw new Error("Joke not found.");
    }

    const comments = await this.db.query.commentsTable.findMany({
      columns: {
        body: true,
      },
      where: eq(commentsTable.jokeId, input.id),
      orderBy: (comment, { asc }) => [asc(comment.createdAt)],
    });

    const updatedJoke = {
      ...updatedJokeRow,
      comments: comments.map((comment) => comment.body),
      canDelete: updatedJokeRow.createdByUserId === userId,
      userVote: input.delta,
    };

    return updatedJoke;
  }

  async deleteJoke(input: DeleteJokeInput, userId: string): Promise<void> {
    const result = await this.db
      .delete(jokesTable)
      .where(
        and(
          eq(jokesTable.id, input.id),
          eq(jokesTable.createdByUserId, userId),
        ),
      );

    const wasDeleted = Number(result.rowCount ?? 0) > 0;

    if (!wasDeleted) {
      throw new Error("Joke not found or you are not allowed to delete it.");
    }
  }
}
