import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
});

const mapTools = [
  {
    functionDeclarations: [
      {
        name: "fly_to_location",
        description:
          "Tìm kiếm một địa điểm theo tên và di chuyển camera bản đồ đến vị trí đó kèm cắm ghim.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            locationName: {
              type: Type.STRING,
              description:
                'Tên địa điểm, địa chỉ hoặc khu vực cần tìm (ví dụ: "Bến Ninh Kiều, Cần Thơ")',
            },
            note: {
              type: Type.STRING,
              description:
                "Mô tả ngắn gọn về địa điểm để hiển thị trong popup trên bản đồ",
            },
          },
          required: ["locationName"],
        },
      },
    ],
  },
];

export default function App() {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  // State cho thanh tìm kiếm thủ công
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // State cho khung chat AI
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: 'Chào bạn! Bạn có thể tự tìm ở ô bên trái hoặc nhắn cho mình như: "Đưa tôi đến Bến Ninh Kiều".',
    },
  ]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);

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
      center: [105.7851, 10.0341], // [lng, lat]
      zoom: 12,
    });

    map.addControl(new maplibregl.NavigationControl(), "bottom-left");
    mapRef.current = map;

    return () => map.remove();
  }, []);

  // Hàm dùng chung để cắm ghim và zoom tới 1 địa điểm (cả Tìm kiếm và AI đều gọi hàm này)
  const focusMapOnFeature = (feature, customNote = "") => {
    const map = mapRef.current;
    if (!map) return null;

    const [lng, lat] = feature.geometry.coordinates;
    const props = feature.properties;
    const placeName = props.name || props.street || "Địa điểm đã chọn";
    const address = [props.city, props.state, props.country]
      .filter(Boolean)
      .join(", ");
    const subText = customNote || address;

    if (markerRef.current) markerRef.current.remove();

    markerRef.current = new maplibregl.Marker({ color: "#e11d48" })
      .setLngLat([lng, lat])
      .setPopup(
        new maplibregl.Popup({ offset: 25 }).setHTML(
          `<strong>${placeName}</strong>${subText ? `<br/><small>${subText}</small>` : ""}`,
        ),
      )
      .addTo(map)
      .togglePopup();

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
      map.flyTo({ center: [lng, lat], zoom: 16, speed: 1.4, essential: true });
    }

    return { placeName, coordinates: [lng, lat] };
  };

  // 2. Gọi Photon API khi người dùng gõ vào ô tìm kiếm (debounce 300ms)
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5`,
        );
        const data = await res.json();
        setResults(data.features || []);
      } catch (err) {
        console.error("Lỗi tìm kiếm:", err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Xử lý khi người dùng click chọn 1 địa điểm từ thanh tìm kiếm
  const handleSelectPlace = (feature) => {
    const info = focusMapOnFeature(feature);
    if (info) {
      setQuery(info.placeName);
      setResults([]);
    }
  };

  // 3. Hàm thực thi khi AI gọi tool "fly_to_location"
  const executeFlyToLocation = async (locationName, note) => {
    try {
      const res = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(locationName)}&limit=1`,
      );
      const data = await res.json();
      const feature = data.features?.[0];

      if (!feature) {
        return { success: false, error: `Không tìm thấy "${locationName}"` };
      }

      const info = focusMapOnFeature(feature, note);
      setQuery(info.placeName);
      setResults([]);
      return { success: true, foundName: info.placeName };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // 4. Xử lý gửi tin nhắn cho AI
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isThinking) return;

    const userText = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setIsThinking(true);

    try {
      const map = mapRef.current;
      const center = map.getCenter();
      const zoom = map.getZoom().toFixed(1);
      const mapContext = `[Ngữ cảnh bản đồ hiện tại: tâm tại vĩ độ ${center.lat.toFixed(4)}, kinh độ ${center.lng.toFixed(4)}, mức zoom ${zoom}]`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: `${mapContext}\nNgười dùng hỏi: ${userText}`,
        config: {
          systemInstruction:
            "Bạn là trợ lý bản đồ số thông minh. Hãy trả lời ngắn gọn, hữu ích bằng tiếng Việt. Khi người dùng muốn tìm, xem hoặc đi đến một địa điểm cụ thể, hãy gọi hàm fly_to_location.",
          tools: mapTools,
        },
      });

      if (response.functionCalls && response.functionCalls.length > 0) {
        const call = response.functionCalls[0];

        if (call.name === "fly_to_location") {
          const { locationName, note } = call.args;
          const result = await executeFlyToLocation(locationName, note);

          const replyText = result.success
            ? `Đã di chuyển bản đồ đến ${result.foundName}. ${note || ""}`
            : `Mình không tìm thấy vị trí "${locationName}" trên bản đồ (${result.error}).`;

          setMessages((prev) => [...prev, { role: "ai", text: replyText }]);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "ai",
            text: response.text || "Mình chưa rõ ý bạn, bạn nói lại nhé.",
          },
        ]);
      }
    } catch (err) {
      console.error("Lỗi AI:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Có lỗi xảy ra khi kết nối AI. Hãy kiểm tra lại API Key.",
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh" }}>
      {/* Thanh tìm kiếm thủ công nổi ở góc trên bên trái */}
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

        {isSearching && (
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

      {/* Khung Chat AI nổi ở bên phải */}
      <div
        style={{
          position: "absolute",
          top: 16,
          right: 16,
          bottom: 16,
          width: 360,
          background: "#fff",
          borderRadius: 12,
          boxShadow: "0 4px 20px rgba(0,0,0,0.18)",
          display: "flex",
          flexDirection: "column",
          fontFamily: "sans-serif",
          zIndex: 10,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "14px 16px",
            background: "#1e293b",
            color: "#fff",
            fontWeight: 600,
          }}
        >
          Trợ lý Bản đồ AI
        </div>

        <div
          style={{
            flex: 1,
            padding: 14,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          {messages.map((msg, idx) => (
            <div
              key={idx}
              style={{
                alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                background: msg.role === "user" ? "#2563eb" : "#f1f5f9",
                color: msg.role === "user" ? "#fff" : "#0f172a",
                padding: "10px 12px",
                borderRadius: 10,
                maxWidth: "85%",
                fontSize: 14,
                lineHeight: 1.4,
                whiteSpace: "pre-wrap",
              }}
            >
              {msg.text}
            </div>
          ))}
          {isThinking && (
            <div style={{ fontSize: 13, color: "#64748b" }}>
              AI đang xử lý...
            </div>
          )}
        </div>

        <form
          onSubmit={handleSendMessage}
          style={{
            display: "flex",
            borderTop: "1px solid #e2e8f0",
            padding: 10,
            gap: 8,
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Hỏi AI hoặc tìm địa điểm..."
            style={{
              flex: 1,
              padding: "10px 12px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              fontSize: 14,
              outline: "none",
            }}
          />
          <button
            type="submit"
            disabled={isThinking}
            style={{
              padding: "0 16px",
              borderRadius: 8,
              border: "none",
              background: "#2563eb",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Gửi
          </button>
        </form>
      </div>
    </div>
  );
}
