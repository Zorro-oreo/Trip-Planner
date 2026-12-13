export async function syncMutations(mutations) {
  const res = await fetch('/api/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mutations }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(body.message ?? `Request failed with ${res.status}`);
    error.status = res.status;
    error.body = body;
    throw error;
  }
  return body;
}
