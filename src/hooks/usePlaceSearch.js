import { useCallback, useEffect, useState } from 'react'
import { MIN_SEARCH_LENGTH, SEARCH_DEBOUNCE_MS } from '../config/mapConfig.js'
import { searchPlaces } from '../services/photonService.js'
import { useDebounce } from './useDebounce.js'

export function usePlaceSearch() {
  const [query, setQuery] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [results, setResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)

  const debouncedSearchTerm = useDebounce(searchTerm, SEARCH_DEBOUNCE_MS)

  useEffect(() => {
    const trimmed = debouncedSearchTerm.trim()
    if (trimmed.length < MIN_SEARCH_LENGTH) return

    const controller = new AbortController()

    searchPlaces(trimmed, { signal: controller.signal })
      .then((features) => {
        setResults(features)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        console.error('Lỗi tìm kiếm:', err)
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsSearching(false)
        }
      })

    return () => controller.abort()
  }, [debouncedSearchTerm])

  const handleQueryChange = useCallback((value) => {
    setQuery(value)
    setSearchTerm(value)

    if (value.trim().length < MIN_SEARCH_LENGTH) {
      setResults([])
      setIsSearching(false)
    } else {
      setIsSearching(true)
    }
  }, [])

  const applySelectedPlace = useCallback((placeName) => {
    setQuery(placeName)
    setSearchTerm('')
    setResults([])
    setIsSearching(false)
  }, [])

  return {
    query,
    results,
    isSearching,
    handleQueryChange,
    applySelectedPlace,
  }
}
