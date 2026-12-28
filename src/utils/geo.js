export function getFeatureName(properties, fallback = 'Địa điểm đã chọn') {
  return properties?.name || properties?.street || fallback
}

export function formatFeatureAddress(properties, { includeStreet = false } = {}) {
  if (!properties) return ''

  const parts = includeStreet
    ? [properties.street, properties.city, properties.country]
    : [properties.city, properties.state, properties.country]

  return parts.filter(Boolean).join(', ')
}

export function parseFeatureBounds(extent) {
  if (!Array.isArray(extent) || extent.length !== 4) return null
  if (!extent.every((value) => typeof value === 'number' && Number.isFinite(value))) {
    return null
  }

  const [minLng, maxLat, maxLng, minLat] = extent
  return [
    [minLng, minLat],
    [maxLng, maxLat],
  ]
}

export function getFeatureKey(feature, fallbackIndex = 0) {
  const props = feature?.properties
  const coords = feature?.geometry?.coordinates

  if (props?.osm_id != null) {
    return `${props.osm_type || 'osm'}-${props.osm_id}`
  }

  if (Array.isArray(coords) && coords.length >= 2) {
    return `${coords[0]}-${coords[1]}-${getFeatureName(props, String(fallbackIndex))}`
  }

  return `place-${fallbackIndex}`
}
