import { type z } from "zod";

import { DataSourceError } from "./types";

/** Validates a record exactly like an API client would; errors name the failing path. */
export function parseRecord<T extends z.ZodType>(
  schema: T,
  input: unknown,
  label: string,
): z.infer<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    const path = issue?.path.join(".") || "(root)";
    throw new DataSourceError(`Invalid ${label} at ${path}: ${issue?.message}`, "mock", {
      cause: result.error,
    });
  }
  return result.data;
}
