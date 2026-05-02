// 国土地理院 住所検索API（無料・APIキー不要・CORS対応）
const GSI_GEOCODE_URL = "https://msearch.gsi.go.jp/address-search/AddressSearch";

interface GsiFeature {
  geometry: { coordinates: [number, number]; type: "Point" };
  properties: { title: string };
  type: "Feature";
}

/**
 * 住所文字列から緯度経度を取得する。
 * 失敗時（住所なし・APIエラー・パースエラー）は null を返す。
 */
export async function geocodeAddress(
  address: string
): Promise<{ lat: number; lng: number } | null> {
  if (!address.trim()) return null;

  try {
    const res = await fetch(
      `${GSI_GEOCODE_URL}?q=${encodeURIComponent(address)}`
    );
    if (!res.ok) return null;

    const data: GsiFeature[] = await res.json();
    if (!Array.isArray(data) || data.length === 0) return null;

    const [lng, lat] = data[0].geometry.coordinates;
    return { lat, lng };
  } catch {
    return null;
  }
}
