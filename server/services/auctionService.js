// Keep data access behind this function so the source can move to MongoDB
// without changing the API response consumed by the frontend.
import { readFile } from 'node:fs/promises';

const dataUrl = new URL('../data/popularAuctions.json', import.meta.url);

export async function getPopularAuctions() {
  const data = await readFile(dataUrl, 'utf8');
  return JSON.parse(data);
}
