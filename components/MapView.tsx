"use client";

import { useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { formatPrice, formatArea } from "@/lib/utils/format";
import type { GeoPoint, PropertyType } from "@/lib/types/property";

const TYPE_COLOR: Record<PropertyType, string> = {
  "中古マンション等": "#3b82f6",
  "宅地(土地と建物)": "#22c55e",
  "宅地(土地)": "#f59e0b",
  農地: "#14b8a6",
  林地: "#10b981",
};

const LEGEND_ITEMS: { type: PropertyType; label: string }[] = [
  { type: "中古マンション等", label: "マンション等" },
  { type: "宅地(土地と建物)", label: "土地＋建物" },
  { type: "宅地(土地)", label: "土地" },
];

// 東京デフォルト座標
const DEFAULT_CENTER: [number, number] = [35.6762, 139.6503];

/** ジオコーデ��ング完了時に地図の表示範囲を全ピンに合わせる */
function MapController({
  points,
  geocoding,
}: {
  points: GeoPoint[];
  geocoding: boolean;
}) {
  const map = useMap();
  const prevGeocoding = useRef(geocoding);

  useEffect(() => {
    const was = prevGeocoding.current;
    prevGeocoding.current = geocoding;

    // geocoding が true → false に切り替わった瞬間にフィット
    if (was && !geocoding && points.length > 0) {
      const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
    }
  });

  return null;
}

interface Props {
  points: GeoPoint[];
  geocoding: boolean;
}

export default function MapView({ points, geocoding }: Props) {
  return (
    <div className="relative h-[480px] w-full overflow-hidden rounded-xl border border-gray-200 shadow-sm">
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={11}
        className="h-full w-full"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {points.map((point, i) => (
          <CircleMarker
            key={i}
            center={[point.lat, point.lng]}
            radius={9}
            pathOptions={{
              fillColor: TYPE_COLOR[point.transaction.Type] ?? "#6b7280",
              fillOpacity: 0.9,
              color: "#ffffff",
              weight: 2,
            }}
          >
            <Popup maxWidth={220} minWidth={180}>
              <PopupContent point={point} />
            </Popup>
          </CircleMarker>
        ))}

        <MapController points={points} geocoding={geocoding} />
      </MapContainer>

      {/* ジオコーディング中のオーバーレイ */}
      {geocoding && (
        <div className="absolute bottom-3 left-3 z-[1000] flex items-center gap-2 rounded-lg bg-white/90 px-3 py-1.5 text-xs text-gray-600 shadow-md backdrop-blur-sm">
          <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-gray-200 border-t-blue-600" />
          位置情報を取得中... ({points.length}件完了)
        </div>
      )}

      {/* 未検索状態のオーバーレイ */}
      {!geocoding && points.length === 0 && (
        <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-gray-50/80 text-sm text-gray-400">
          検索すると地図にピンが表示されます
        </div>
      )}

      {/* 凡例 */}
      <div className="absolute bottom-3 right-3 z-[1000] rounded-lg bg-white/90 px-3 py-2 text-xs shadow-md backdrop-blur-sm">
        {LEGEND_ITEMS.map(({ type, label }) => (
          <div key={type} className="flex items-center gap-1.5 py-0.5">
            <span
              className="inline-block h-3 w-3 rounded-full border border-white shadow-sm"
              style={{ backgroundColor: TYPE_COLOR[type] }}
            />
            <span className="text-gray-700">{label}</span>
          </div>
        ))}
        <p className="mt-1 text-gray-400">※位置は目安です</p>
      </div>
    </div>
  );
}

function PopupContent({ point }: { point: GeoPoint }) {
  const t = point.transaction;
  const location = [t.Prefecture, t.Municipality, t.DistrictName]
    .filter(Boolean)
    .join(" ");
  const area =
    t.Type === "宅地(土地)"
      ? formatArea(t.Area)
      : formatArea(t.TotalFloorArea || t.Area);

  return (
    <div className="flex flex-col gap-1 py-1 text-sm">
      <p className="font-semibold leading-snug text-gray-900">{location}</p>
      <p className="text-base font-bold text-blue-700">
        {formatPrice(t.TradePrice)}
      </p>
      <p className="text-xs text-gray-500">{t.Type}</p>
      <div className="mt-0.5 flex flex-col gap-0.5 text-xs text-gray-600">
        <span>面積: {area}</span>
        {t.FloorPlan && <span>間取り: {t.FloorPlan}</span>}
        {t.BuildingYear && <span>建築年: {t.BuildingYear}</span>}
        <span className="text-gray-400">{t.Period}</span>
      </div>
    </div>
  );
}
