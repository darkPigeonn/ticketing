import axios from "axios";
import { SchemaValidationError } from "~/utils/schema";

export function getApiErrorMessage(error: unknown, fallback = "Terjadi kesalahan pada server.") {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return fallback;
}

export async function withApiError<T>(executor: () => Promise<T>, fallback?: string): Promise<T> {
  try {
    return await executor();
  } catch (error) {
    if (error instanceof SchemaValidationError) {
      throw error;
    }
    throw new Error(getApiErrorMessage(error, fallback));
  }
}

export function isSchemaValidationError(error: unknown): error is SchemaValidationError {
  return error instanceof SchemaValidationError;
}
