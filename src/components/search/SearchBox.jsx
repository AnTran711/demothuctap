import { getFeatureKey } from '../../utils/geo.js'
import { SearchResultItem } from './SearchResultItem.jsx'
import './SearchBox.css'

export function SearchBox({
  query,
  results,
  isSearching,
  onQueryChange,
  onSelectPlace,
}) {
  return (
    <div className="search-box">
      <input
        type="text"
        className="search-box__input"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Nhập địa điểm cần tìm..."
      />

      {isSearching && (
        <div className="search-box__status">Đang tìm kiếm...</div>
      )}

      {results.length > 0 && (
        <ul className="search-box__results">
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
