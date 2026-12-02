// Comparisons API client. Backend: server/routes/compare.js
export async function fetchComparison(ids, { signal } = {}) {
  const query = encodeURIComponent(ids.join(','));
  const response = await fetch(`/api/compare?ids=${query}`, { signal });
  if (!response.ok) throw new Error('Failed to load comparison');

  const data = await response.json();
  return data.listings;
}
