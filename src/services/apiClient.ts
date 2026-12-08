/**
 * Typed HTTP client wrapper supporting AbortController request cancellation,
 * timeouts, Bearer auth header injection, and consistent JSON error handling.
 * @module services/apiClient
 */

export interface ApiRequestOptions extends Omit<RequestInit, 'body' | 'headers'> {
  body?: unknown;
  token?: string | null;
  headers?: Record<string, string>;
  timeoutMs?: number;
}

export interface ApiResponse<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
}

/**
 * Executes a JSON fetch request with optional timeout and external AbortSignal support.
 * Cleans up internal timeout handles deterministically to avoid timer leaks.
 * @param url Relative or absolute API endpoint URL
 * @param options Fetch options, auth token, JSON body, and timeout settings
 * @returns Parsed response wrapper with `ok`, `status`, `data`, and optional `error`
 */
export async function apiRequest<T>(
  url: string,
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const { body, token, headers = {}, timeoutMs = 10000, signal, ...rest } = options;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const finalHeaders: Record<string, string> = { ...headers };
  if (body !== undefined && !finalHeaders['Content-Type']) {
    finalHeaders['Content-Type'] = 'application/json';
  }
  if (token) {
    finalHeaders['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      ...rest,
      headers: finalHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    const parsed = (await response.json().catch(() => null)) as (T & { error?: string }) | null;
    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        data: parsed,
        error: parsed?.error || `Request failed (${response.status})`,
      };
    }
    return { ok: true, status: response.status, data: parsed };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      status: 0,
      data: null,
      error: isAbort ? 'Request timed out or cancelled' : 'Network connection unavailable',
    };
  } finally {
    window.clearTimeout(timeoutId);
    if (signal) signal.removeEventListener('abort', onExternalAbort);
  }
}
