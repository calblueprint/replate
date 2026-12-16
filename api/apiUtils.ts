import type { z } from 'zod';

export interface ApiOptions extends RequestInit {
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  schema?: z.ZodType;
}

export class ApiError extends Error {
  status: number;
  errors: string[];

  constructor(message: string, status: number = 0, errors: string[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function fetchWithTimeout(
  url: string,
  { timeout = 30000, ...fetchOptions }: RequestInit & { timeout?: number },
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    return await fetch(url, { ...fetchOptions, signal: controller.signal });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(
        'Request timeout. Please check your connection and try again.',
        0,
        ['timeout'],
      );
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function parseApiError(response: Response): Promise<ApiError> {
  const text = await response.text().catch(() => '');
  if (!text) {
    return new ApiError(`Server error (${response.status})`, response.status);
  }

  try {
    const data = JSON.parse(text) as {
      errors?: string[] | string;
      error?: string;
      message?: string;
    };
    const errors = Array.isArray(data.errors)
      ? data.errors
      : typeof data.errors === 'string' && data.errors.trim()
        ? [data.errors]
        : [];
    const message =
      errors.join(', ') ||
      data.error ||
      data.message ||
      `Request failed with status ${response.status}`;
    return new ApiError(message, response.status, errors);
  } catch {
    const fallback = text.trim().startsWith('<')
      ? `Server error (${response.status})`
      : text;
    return new ApiError(fallback, response.status);
  }
}

function normalizeError(error: unknown): Error {
  if (error instanceof TypeError && error.message.includes('fetch')) {
    return new ApiError(
      'Network error. Please check your connection and try again.',
      0,
    );
  }
  return error instanceof Error
    ? error
    : new ApiError('Unknown error occurred');
}

function isRetryable(error: unknown, normalized: Error): boolean {
  if (normalized instanceof ApiError) {
    return (
      normalized.status === 0 ||
      (normalized.status >= 500 && normalized.status < 600)
    );
  }
  return error instanceof TypeError;
}

export async function apiRequest<T = unknown>(
  url: string,
  options: ApiOptions = {},
): Promise<T> {
  const {
    timeout = 30000,
    retries: retriesOverride,
    retryDelay = 1000,
    schema,
    ...fetchOptions
  } = options;
  const isGet =
    !fetchOptions.method || fetchOptions.method.toUpperCase() === 'GET';
  const retries = retriesOverride ?? (isGet ? 2 : 0);

  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetchWithTimeout(url, {
        ...fetchOptions,
        timeout,
      });
      if (!response.ok) throw await parseApiError(response);

      if (response.status === 204) return undefined as T;
      const text = await response.text();
      if (!text) return undefined as T;

      const data: unknown = JSON.parse(text);
      if (!schema) return data as T;

      const result = schema.safeParse(data);
      if (!result.success) {
        throw new ApiError(
          'Invalid response structure from server',
          response.status,
          ['validation_failed'],
        );
      }
      return result.data as T;
    } catch (error) {
      const normalized = normalizeError(error);
      if (attempt >= retries || !isRetryable(error, normalized)) {
        throw normalized;
      }
      await new Promise(resolve =>
        setTimeout(resolve, retryDelay * (attempt + 1)),
      );
    }
  }
}
