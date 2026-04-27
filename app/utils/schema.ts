import type { ZodIssue, ZodSchema } from "zod";

export class SchemaValidationError extends Error {
  fieldErrors: Record<string, string>;

  constructor(message: string, issues: ZodIssue[]) {
    super(message);
    this.name = "SchemaValidationError";
    this.fieldErrors = {};
    for (const issue of issues) {
      const key = issue.path.join(".");
      if (key && !this.fieldErrors[key]) {
        this.fieldErrors[key] = issue.message;
      }
    }
  }
}

export function parseBySchema<T>(schema: ZodSchema<T>, payload: unknown, label: string): T {
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    throw new SchemaValidationError(`Format ${label} tidak valid.`, parsed.error.issues);
  }
  return parsed.data;
}
