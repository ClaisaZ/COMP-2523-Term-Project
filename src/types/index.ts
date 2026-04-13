import type { CommentRow, JokeRow } from "#/dal/db/schema";

export type Joke = Pick<
  JokeRow,
  "id" | "question" | "answer" | "score" | "createdByUserId"
> & {
  comments: CommentRow["body"][];
  canDelete?: boolean;
  userVote?: 1 | -1 | null;
};

export interface CreateJokeInput {
  question: Joke["question"];
  answer: Joke["answer"];
}

export interface VoteJokeInput {
  id: Joke["id"];
  delta: 1 | -1;
}

export interface DeleteJokeInput {
  id: Joke["id"];
}