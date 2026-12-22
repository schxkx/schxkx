/** Request GitHub GraphQL data without publishing partial or invalid responses. */
export async function requestGraphQL({ token, query, variables, fetchImpl = fetch, timeoutMs = 30_000 }) {
  const response = await fetchImpl('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'profile-readme',
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`GitHub GraphQL HTTP ${response.status}`);
  const payload = await response.json();
  if (payload.errors?.length) throw new Error('GitHub GraphQL returned errors; statistics were not updated');
  if (!payload.data || typeof payload.data !== 'object') throw new Error('GitHub GraphQL response has no data');
  return payload.data;
}
