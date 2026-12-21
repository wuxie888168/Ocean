export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(init?.headers || {}),
    },
  });
  const json = (await response.json()) as { ok: boolean; data?: T; error?: string };
  if (!response.ok || !json.ok) {
    throw new Error(json.error || "Request failed");
  }
  return json.data as T;
}
