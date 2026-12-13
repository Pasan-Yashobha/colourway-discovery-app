import { API_ERRORS } from '@/api/constants';

export type ApiError = {
  status?: number | string;
  data?: unknown;
  error?: string;
  message?: string;
};

function serverMessage(data: unknown): string | null {
  if (data && typeof data === 'object' && 'message' in data) {
    const message = (data as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim()) {
      return message;
    }
  }
  return null;
}

/** Turns an RTK Query / thunk error into a sentence a person can act on. */
export function getErrorMessage(error: unknown): string {
  if (!error || typeof error !== 'object') {
    return API_ERRORS.generic;
  }
  const { status, data, error: customMessage } = error as ApiError;

  if (status === 'FETCH_ERROR') return API_ERRORS.network;
  if (status === 'TIMEOUT_ERROR') return API_ERRORS.timeout;
  if (status === 'PARSING_ERROR') return API_ERRORS.badResponse;
  if (status === 'CUSTOM_ERROR' && customMessage) return customMessage;
  if (typeof status === 'number') {
    if (status >= 500) return API_ERRORS.server;
    if (status >= 400) return serverMessage(data) ?? API_ERRORS.generic;
  }
  return API_ERRORS.generic;
}
