const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export async function api<T>(
  path: string,
  init: RequestInit & { token?: string } = {},
): Promise<T> {
  const { token, ...rest } = init;
  // `cache: 'no-store'` là extension của Next.js trên RequestInit. tsc với
  // lib DOM thuần chưa biết field này; cast object thay vì augment lib toàn
  // cục để giữ scope hẹp.
  const nextInit = { ...rest, cache: 'no-store' } as RequestInit;
  const res = await fetch(`${API_URL}${path}`, {
    ...nextInit,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...rest.headers,
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API ${res.status}: ${body}`);
  }
  return res.json() as Promise<T>;
}
