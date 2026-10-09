export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export class ApiTimeoutError extends ApiError {
  constructor() {
    super("The request timed out. Please try again.", 408);
    this.name = "ApiTimeoutError";
  }
}

export class ApiResponseError extends Error {
  constructor() {
    super("The server returned invalid JSON.");
    this.name = "ApiResponseError";
  }
}

type ApiRequestOptions = RequestInit & {
  timeoutMs?: number;
};

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.trim();

  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is missing");
  }

  const {
    timeoutMs = 60_000,
    signal: externalSignal,
    ...requestOptions
  } = options;

  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new Error("timeoutMs must be a positive number");
  }

  const headers = new Headers(requestOptions.headers);
  headers.set("Accept", "application/json");

  if (
    typeof requestOptions.body === "string" &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const url =
    `${baseUrl.replace(/\/+$/, "")}/` +
    path.replace(/^\/+/, "");

  const controller = new AbortController();
  let timedOut = false;

  function handleExternalAbort() {
    controller.abort(externalSignal?.reason);
  }

  if (externalSignal?.aborted) {
    handleExternalAbort();
  } else {
    externalSignal?.addEventListener(
      "abort",
      handleExternalAbort,
      { once: true },
    );
  }

  const timeoutId = setTimeout(() => {
    if (!controller.signal.aborted) {
      timedOut = true;
      controller.abort();
    }
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      ...requestOptions,
      headers,
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new ApiError(
        `Request failed with status ${response.status}`,
        response.status,
      );
    }

    const responseText = await response.text();

    if (!responseText.trim()) {
      return undefined as T;
    }

    try {
      return JSON.parse(responseText) as T;
    } catch {
      throw new ApiResponseError();
    }
  } catch (error) {
    if (timedOut) {
      throw new ApiTimeoutError();
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);

    externalSignal?.removeEventListener(
      "abort",
      handleExternalAbort,
    );
  }
}