export const DEFAULT_MAP_CENTER = [105.7851, 10.0341] // [lng, lat] - Cần Thơ
export const DEFAULT_MAP_ZOOM = 12
export const FOCUS_ZOOM = 16
export const FIT_BOUNDS_OPTIONS = { padding: 60, maxZoom: 16, duration: 1500 }
export const FLY_TO_OPTIONS = { zoom: FOCUS_ZOOM, speed: 1.4, essential: true }
export const DEFAULT_MARKER_COLOR = '#e11d48'
export const POPUP_OFFSET = 25

export const PHOTON_API_URL = 'https://photon.komoot.io/api/'
export const DEFAULT_SEARCH_LIMIT = 5
export const MIN_SEARCH_LENGTH = 2
export const SEARCH_DEBOUNCE_MS = 300

export const OSM_RASTER_STYLE = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '&copy; OpenStreetMap Contributors',
    },
  },
  layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
}
