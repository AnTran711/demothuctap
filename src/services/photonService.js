import { DEFAULT_SEARCH_LIMIT, PHOTON_API_URL } from '../config/mapConfig.js'

export async function searchPlaces(
  query,
  { limit = DEFAULT_SEARCH_LIMIT, signal } = {},
) {
  const trimmed = query.trim()
  if (!trimmed) return []

  const url = `${PHOTON_API_URL}?q=${encodeURIComponent(trimmed)}&limit=${limit}`
  const res = await fetch(url, { signal })

  if (!res.ok) {
    throw new Error(`Photon API lỗi (${res.status})`)
  }

  const data = await res.json()
  return Array.isArray(data.features) ? data.features : []
}

export async function findFirstPlace(query, { signal } = {}) {
  const features = await searchPlaces(query, { limit: 1, signal })
  return features[0] ?? null
}
