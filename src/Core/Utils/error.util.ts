import { isAxiosError } from 'axios';
import type { ApiResponse } from '../Models/api.models';

/** Turns any error into a message that is safe to show to the user. */
export function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    // The API answered with an error (400, 401, 409, 429, 500 ...)
    const body = error.response?.data as Partial<ApiResponse<unknown>> | undefined;

    if (body?.errors && body.errors.length > 0) {
      return body.errors.join(' ');
    }
    if (body?.message) {
      return body.message;
    }

    // The API did not answer at all
    if (error.code === 'ERR_NETWORK') {
      return 'Cannot reach the server. Check that the API is running and the https certificate is trusted.';
    }
  }

  return 'Something went wrong. Please try again.';
}