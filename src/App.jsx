import { useCallback } from 'react'
import { ChatPanel } from './components/chat/ChatPanel.jsx'
import { MapView } from './components/map/MapView.jsx'
import { SearchBox } from './components/search/SearchBox.jsx'
import { useMap } from './hooks/useMap.js'
import { useMapChat } from './hooks/useMapChat.js'
import { usePlaceSearch } from './hooks/usePlaceSearch.js'

export default function App() {
  const { mapContainerRef, focusOnFeature, getMapViewState } = useMap()
  const { query, results, isSearching, handleQueryChange, applySelectedPlace } =
    usePlaceSearch()
  const { messages, input, isThinking, setInput, sendMessage } = useMapChat({
    getMapViewState,
    onFocusFeature: focusOnFeature,
    onPlaceSelected: applySelectedPlace,
  })

  const handleSelectPlace = useCallback(
    (feature) => {
      const info = focusOnFeature(feature)
      if (info) {
        applySelectedPlace(info.placeName)
      }
    },
    [applySelectedPlace, focusOnFeature],
  )

  return (
    <div className="relative h-screen w-screen">
      <SearchBox
        query={query}
        results={results}
        isSearching={isSearching}
        onQueryChange={handleQueryChange}
        onSelectPlace={handleSelectPlace}
      />
      <MapView containerRef={mapContainerRef} />
      <ChatPanel
        messages={messages}
        input={input}
        isThinking={isThinking}
        onInputChange={setInput}
        onSubmit={sendMessage}
      />
    </div>
  )
}
