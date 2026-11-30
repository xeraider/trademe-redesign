export async function fetchPopularAuctions({ signal } = {}) {
  const response = await fetch('/api/listings/popular', { signal });
  if (!response.ok) throw new Error('Failed to load popular auctions');

  const data = await response.json();
  return data.auctions;
}
