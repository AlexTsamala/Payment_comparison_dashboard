/** Fetch JSON from an internal API route, surfacing the route's error message. */
export async function fetchJson<T>(
  url: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(url, init);

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error) message = body.error;
    } catch {
      // response had no JSON body; keep the status-based message
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}
