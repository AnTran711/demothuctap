import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

export default function App() {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // 1. Khởi tạo bản đồ
  useEffect(() => {
    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "&copy; OpenStreetMap Contributors",
          },
        },
        layers: [{ id: "osm", type: "raster", source: "osm" }],
      },
      center: [106.660172, 10.762622], // Tọa độ mặc định [lng, lat]
      zoom: 6,
    });

    // Thêm nút phóng to / thu nhỏ và la bàn
    map.addControl(new maplibregl.NavigationControl(), "bottom-right");
    mapRef.current = map;

    return () => map.remove();
  }, []);

  // 2. Gọi Photon API khi người dùng gõ (có debounce 300ms)
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5`,
        );
        const data = await res.json();
        setResults(data.features || []);
      } catch (err) {
        console.error("Lỗi tìm kiếm:", err);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // 3. Xử lý khi chọn một địa điểm từ danh sách gợi ý
  const handleSelectPlace = (feature) => {
    const map = mapRef.current;
    if (!map) return;

    const [lng, lat] = feature.geometry.coordinates;
    const props = feature.properties;
    const placeName = props.name || props.street || "Địa điểm đã chọn";
    const address = [props.city, props.state, props.country]
      .filter(Boolean)
      .join(", ");

    // Xóa ghim cũ nếu có và cắm ghim mới
    if (markerRef.current) markerRef.current.remove();

    markerRef.current = new maplibregl.Marker({ color: "#e11d48" })
      .setLngLat([lng, lat])
      .setPopup(
        new maplibregl.Popup({ offset: 25 }).setHTML(
          `<strong>${placeName}</strong><br/><small>${address}</small>`,
        ),
      )
      .addTo(map)
      .togglePopup();

    // Nếu địa điểm là một khu vực lớn (có extent), căn zoom vừa khung
    // Photon trả về extent theo thứ tự: [minLng, maxLat, maxLng, minLat]
    if (props.extent) {
      const [minLng, maxLat, maxLng, minLat] = props.extent;
      map.fitBounds(
        [
          [minLng, minLat],
          [maxLng, maxLat],
        ],
        { padding: 60, maxZoom: 16, duration: 1500 },
      );
    } else {
      // Nếu là điểm cụ thể, bay mượt tới tọa độ đó
      map.flyTo({
        center: [lng, lat],
        zoom: 16,
        speed: 1.4,
        essential: true,
      });
    }

    setQuery(placeName);
    setResults([]);
  };

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh" }}>
      {/* Thanh tìm kiếm nổi trên bản đồ */}
      <div
        style={{
          position: "absolute",
          top: 16,
          left: 16,
          zIndex: 10,
          width: 340,
          fontFamily: "sans-serif",
        }}
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nhập địa điểm cần tìm..."
          style={{
            width: "100%",
            padding: "12px 14px",
            borderRadius: 8,
            border: "1px solid #ccc",
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            fontSize: 15,
            boxSizing: "border-box",
          }}
        />

        {isLoading && (
          <div style={{ background: "#fff", padding: 10, fontSize: 13 }}>
            Đang tìm kiếm...
          </div>
        )}

        {results.length > 0 && (
          <ul
            style={{
              listStyle: "none",
              margin: "4px 0 0",
              padding: 0,
              background: "#fff",
              borderRadius: 8,
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              overflow: "hidden",
            }}
          >
            {results.map((item, idx) => {
              const p = item.properties;
              const sub = [p.street, p.city, p.country]
                .filter(Boolean)
                .join(", ");
              return (
                <li
                  key={idx}
                  onClick={() => handleSelectPlace(item)}
                  style={{
                    padding: "10px 14px",
                    borderBottom: "1px solid #eee",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: 14 }}>
                    {p.name || p.street || "Không rõ tên"}
                  </div>
                  {sub && (
                    <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>
                      {sub}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Khung chứa bản đồ */}
      <div ref={mapContainerRef} style={{ width: "100%", height: "100%" }} />
    </div>
  );
}
