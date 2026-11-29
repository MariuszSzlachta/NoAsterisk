import { authTokens } from '#shared/api/auth-tokens';

export class NetworkError extends Error {
  constructor(cause: unknown) {
    super('Unable to reach the server', { cause });
    this.name = 'NetworkError';
  }
}

const fetchFromServer = async (
  url: string,
  init: RequestInit,
): Promise<Response> => {
  try {
    return await fetch(url, init);
  } catch (error) {
    if (init.signal?.aborted) throw error;
    throw new NetworkError(error);
  }
};

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;
  readonly code?: string;

  constructor(message: string, status: number, body?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
    this.code =
      typeof body === 'object' &&
      body !== null &&
      'code' in body &&
      typeof body.code === 'string'
        ? body.code
        : undefined;
  }
}

export interface RequestOptions {
  headers?: Record<string, string>;
  signal?: AbortSignal;
  skipAuth?: boolean;
}

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

let refreshPromise: Promise<boolean> | undefined;

const isAccessTokenResponse = (
  value: unknown,
): value is { readonly accessToken: string } =>
  typeof value === 'object' &&
  value !== null &&
  'accessToken' in value &&
  typeof value.accessToken === 'string';

const attemptTokenRefresh = async (baseUrl: string): Promise<boolean> => {
  try {
    const response = await fetchFromServer(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      cache: 'no-store',
    });

    if (!response.ok) {
      return false;
    }

    const data: unknown = await response.json();
    if (isAccessTokenResponse(data)) {
      authTokens.setAccessToken(data.accessToken);
      return true;
    }

    return false;
  } catch (error) {
    if (error instanceof NetworkError) throw error;
    return false;
  }
};

export class HttpClient {
  readonly #baseUrl: string;
  readonly #tokenProvider: () => string | undefined;

  constructor(baseUrl: string, tokenProvider: () => string | undefined) {
    this.#baseUrl = baseUrl;
    this.#tokenProvider = tokenProvider;
  }

  async get<TResponse>(
    path: string,
    options?: RequestOptions,
  ): Promise<TResponse> {
    return this.requestWithRetry<TResponse>('GET', path, undefined, options);
  }

  async post<TResponse, TBody extends object>(
    path: string,
    body: TBody,
    options?: RequestOptions,
  ): Promise<TResponse> {
    return this.requestWithRetry<TResponse>('POST', path, body, options);
  }

  async patch<TResponse, TBody extends object>(
    path: string,
    body: TBody,
    options?: RequestOptions,
  ): Promise<TResponse> {
    return this.requestWithRetry<TResponse>('PATCH', path, body, options);
  }

  async put<TResponse, TBody extends object>(
    path: string,
    body: TBody,
    options?: RequestOptions,
  ): Promise<TResponse> {
    return this.requestWithRetry<TResponse>('PUT', path, body, options);
  }

  async delete<TResponse, TBody extends object = Record<string, never>>(
    path: string,
    body?: TBody,
    options?: RequestOptions,
  ): Promise<TResponse> {
    return this.requestWithRetry<TResponse>('DELETE', path, body, options);
  }

  private async requestWithRetry<TResponse>(
    method: HttpMethod,
    path: string,
    body?: object,
    options?: RequestOptions,
  ): Promise<TResponse> {
    try {
      return await this.request<TResponse>(method, path, body, options);
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 401 &&
        !options?.skipAuth
      ) {
        const refreshed = await this.refreshToken();
        if (refreshed) {
          return this.request<TResponse>(method, path, body, options);
        }
        authTokens.clear();
      }
      throw error;
    }
  }

  private async refreshToken(): Promise<boolean> {
    if (!refreshPromise) {
      refreshPromise = attemptTokenRefresh(this.#baseUrl).finally(() => {
        refreshPromise = undefined;
      });
    }
    return refreshPromise;
  }

  private async request<TResponse>(
    method: HttpMethod,
    path: string,
    body?: object,
    options?: RequestOptions,
  ): Promise<TResponse> {
    const headers = this.buildHeaders(options);

    const response = await fetchFromServer(`${this.#baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: options?.signal,
      credentials: 'include',
      cache: 'no-store',
    });

    return this.handleResponse<TResponse>(response);
  }

  private buildHeaders(options?: RequestOptions): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options?.headers,
    };

    if (!options?.skipAuth) {
      const token = this.#tokenProvider();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  private async handleResponse<TResponse>(
    response: Response,
  ): Promise<TResponse> {
    if (!response.ok) {
      const body = await response.json().catch(() => undefined);
      throw new ApiError(
        `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        body,
      );
    }

    const responseText = await response.text();
    if (responseText.length === 0) return {} as TResponse;

    return JSON.parse(responseText) as TResponse;
  }
}

export const apiClient = new HttpClient('/api', () =>
  authTokens.getAccessToken(),
);
