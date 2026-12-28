import { getFeatureKey } from '../../utils/geo.js'
import { SearchResultItem } from './SearchResultItem.jsx'

export function SearchBox({
  query,
  results,
  isSearching,
  onQueryChange,
  onSelectPlace,
}) {
  return (
    <div className="absolute top-4 left-4 z-10 w-[340px]">
      <input
        type="text"
        className="box-border w-full rounded-lg border border-line bg-surface px-3.5 py-3 text-[15px] shadow-search"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Nhập địa điểm cần tìm..."
      />

      {isSearching && (
        <div className="bg-surface p-2.5 text-[13px]">Đang tìm kiếm...</div>
      )}

      {results.length > 0 && (
        <ul className="mt-1 list-none overflow-hidden rounded-lg bg-surface p-0 shadow-dropdown">
          {results.map((item, idx) => (
            <SearchResultItem
              key={getFeatureKey(item, idx)}
              feature={item}
              onSelect={onSelectPlace}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
