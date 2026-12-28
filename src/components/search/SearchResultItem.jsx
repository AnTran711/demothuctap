import { formatFeatureAddress, getFeatureName } from '../../utils/geo.js'

export function SearchResultItem({ feature, onSelect }) {
  const props = feature.properties ?? {}
  const name = getFeatureName(props, 'Không rõ tên')
  const address = formatFeatureAddress(props, { includeStreet: true })

  return (
    <li className="border-b border-line-light last:border-b-0">
      <button
        type="button"
        className="block w-full cursor-pointer border-0 bg-transparent px-3.5 py-2.5 text-left hover:bg-subtle"
        onClick={() => onSelect(feature)}
      >
        <div className="text-sm font-semibold text-ink">{name}</div>
        {address && (
          <div className="mt-0.5 text-xs text-muted">{address}</div>
        )}
      </button>
    </li>
  )
}
