export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** 실제 서버가 생기면 이 주소만 바꾸면 된다. */
const API_BASE_URL = `${import.meta.env.BASE_URL}api`;

export async function fetchJson<TResponse>(path: string, signal?: AbortSignal): Promise<TResponse> {
  const response = await fetch(`${API_BASE_URL}${path}`, { signal });
  if (!response.ok) {
    throw new ApiError(`요청에 실패했습니다: ${path}`, response.status);
  }
  return (await response.json()) as TResponse;
}
