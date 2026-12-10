import { z } from 'zod';

import { authTokens } from '#shared/api/auth-tokens';
import { ApiError } from '#shared/api/http-client/api-error';
import { fetchFromServer } from '#shared/api/http-client/fetch-from-server';
import { refreshAccessToken } from '#shared/api/http-client/refresh-access-token';
import type { HttpMethod, RequestOptions } from '#shared/api/http-client/types';
import { parseJsonValue } from '#shared/lib/parse-json-value';
import type { JsonValue } from '#shared/types/json-value';

export class HttpClient {
  readonly #baseUrl: string;
  readonly #tokenProvider: () => string | undefined;

  constructor(baseUrl: string, tokenProvider: () => string | undefined) {
    this.#baseUrl = baseUrl;
    this.#tokenProvider = tokenProvider;
  }

  async get(
    path: string,
    options?: RequestOptions,
  ): Promise<JsonValue | undefined> {
    return this.requestWithRetry('GET', path, undefined, options);
  }

  async post(
    path: string,
    body: object,
    options?: RequestOptions,
  ): Promise<JsonValue | undefined> {
    return this.requestWithRetry('POST', path, body, options);
  }

  async patch(
    path: string,
    body: object,
    options?: RequestOptions,
  ): Promise<JsonValue | undefined> {
    return this.requestWithRetry('PATCH', path, body, options);
  }

  async put(
    path: string,
    body: object,
    options?: RequestOptions,
  ): Promise<JsonValue | undefined> {
    return this.requestWithRetry('PUT', path, body, options);
  }

  async delete(
    path: string,
    body?: object,
    options?: RequestOptions,
  ): Promise<JsonValue | undefined> {
    return this.requestWithRetry('DELETE', path, body, options);
  }

  private async requestWithRetry(
    method: HttpMethod,
    path: string,
    body?: object,
    options?: RequestOptions,
  ): Promise<JsonValue | undefined> {
    try {
      return await this.request(method, path, body, options);
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 401 &&
        !options?.skipAuth
      ) {
        const refreshed = await this.refreshToken();
        if (refreshed) {
          return this.request(method, path, body, options);
        }

        authTokens.clear();
      }

      throw error;
    }
  }

  private refreshToken(): Promise<boolean> {
    return refreshAccessToken(this.#baseUrl);
  }

  private async request(
    method: HttpMethod,
    path: string,
    body?: object,
    options?: RequestOptions,
  ): Promise<JsonValue | undefined> {
    const headers = this.buildHeaders(options);

    const response = await fetchFromServer(`${this.#baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: options?.signal,
      credentials: 'include',
      cache: 'no-store',
    });

    return this.handleResponse(response);
  }

  private buildHeaders(options?: RequestOptions): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options?.headers,
    };

    if (options?.skipAuth) {
      return headers;
    }

    const token = this.#tokenProvider();
    if (!token) {
      return headers;
    }

    return { ...headers, Authorization: `Bearer ${token}` };
  }

  private async handleResponse(
    response: Response,
  ): Promise<JsonValue | undefined> {
    if (!response.ok) {
      const body: JsonValue | undefined = await response
        .json()
        .then((value) => z.json().parse(value))
        .catch(() => undefined);
      throw new ApiError(
        `HTTP ${String(response.status)}: ${response.statusText}`,
        response.status,
        body,
      );
    }

    const responseText = await response.text();
    if (responseText.length === 0) {
      return undefined;
    }

    const parsedBody = parseJsonValue(responseText);
    if (parsedBody === undefined) {
      throw new SyntaxError('The server response was not valid JSON.');
    }

    return parsedBody;
  }
}
