import { formatFeatureAddress, getFeatureName } from '../../utils/geo.js'

export function SearchResultItem({ feature, onSelect }) {
  const props = feature.properties ?? {}
  const name = getFeatureName(props, 'Không rõ tên')
  const address = formatFeatureAddress(props, { includeStreet: true })

  return (
    <li className="search-result-item">
      <button
        type="button"
        className="search-result-item__button"
        onClick={() => onSelect(feature)}
      >
        <div className="search-result-item__name">{name}</div>
        {address && (
          <div className="search-result-item__address">{address}</div>
        )}
      </button>
    </li>
  )
}
