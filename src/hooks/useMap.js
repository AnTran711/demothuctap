import { useCallback, useEffect, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  DEFAULT_MARKER_COLOR,
  FIT_BOUNDS_OPTIONS,
  FLY_TO_OPTIONS,
  OSM_RASTER_STYLE,
  POPUP_OFFSET,
} from '../config/mapConfig.js'
import {
  formatFeatureAddress,
  getFeatureName,
  parseFeatureBounds,
} from '../utils/geo.js'
import { createPlacePopupContent } from '../utils/mapPopup.js'

export function useMap() {
  const mapContainerRef = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)

  useEffect(() => {
    if (!mapContainerRef.current) return

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: OSM_RASTER_STYLE,
      center: DEFAULT_MAP_CENTER,
      zoom: DEFAULT_MAP_ZOOM,
    })

    map.addControl(new maplibregl.NavigationControl(), 'bottom-left')
    mapRef.current = map

    return () => {
      markerRef.current?.remove()
      markerRef.current = null
      map.remove()
      mapRef.current = null
    }
  }, [])

  const focusOnFeature = useCallback((feature, customNote = '') => {
    const map = mapRef.current
    const coords = feature?.geometry?.coordinates
    if (!map || !Array.isArray(coords) || coords.length < 2) return null

    const [lng, lat] = coords
    const props = feature.properties ?? {}
    const placeName = getFeatureName(props)
    const address = formatFeatureAddress(props)
    const subText = customNote || address

    markerRef.current?.remove()

    const popup = new maplibregl.Popup({ offset: POPUP_OFFSET }).setDOMContent(
      createPlacePopupContent(placeName, subText),
    )

    markerRef.current = new maplibregl.Marker({ color: DEFAULT_MARKER_COLOR })
      .setLngLat([lng, lat])
      .setPopup(popup)
      .addTo(map)
      .togglePopup()

    const bounds = parseFeatureBounds(props.extent)
    if (bounds) {
      map.fitBounds(bounds, FIT_BOUNDS_OPTIONS)
    } else {
      map.flyTo({ center: [lng, lat], ...FLY_TO_OPTIONS })
    }

    return { placeName, coordinates: [lng, lat] }
  }, [])

  const getMapViewState = useCallback(() => {
    const map = mapRef.current
    if (!map) return null

    const center = map.getCenter()
    return {
      lat: center.lat,
      lng: center.lng,
      zoom: map.getZoom(),
    }
  }, [])

  return {
    mapContainerRef,
    focusOnFeature,
    getMapViewState,
  }
}
