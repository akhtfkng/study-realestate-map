"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import SearchForm from "@/components/SearchForm";
import ResultList from "@/components/ResultList";
import { geocodeAddress } from "@/lib/api/geocode";
import type {
  PropertyTransaction,
  SearchParams,
  PropertiesApiResponse,
  GeoPoint,
} from "@/lib/types/property";

// Leaflet は window オブジェクトを使うため SSR を無効化して動的インポート
const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[480px] items-center justify-center rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-400">
      地図を読み込み中...
    </div>
  ),
});

type Tab = "list" | "map";

export default function SearchPage() {
  const [results, setResults] = useState<PropertyTransaction[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [geoPoints, setGeoPoints] = useState<GeoPoint[]>([]);
  const [geocoding, setGeocoding] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("list");

  async function handleSearch(params: SearchParams) {
    setLoading(true);
    setError(null);
    setResults(null);
    setGeoPoints([]);
    setGeocoding(false);

    try {
      const query = new URLSearchParams({
        prefecture: params.prefecture,
        city: params.city,
        year: params.year,
        quarter: params.quarter,
      }).toString();

      const res = await fetch(`/api/properties?${query}`);
      const json: PropertiesApiResponse = await res.json();

      if (!res.ok || json.status !== "OK") {
        const msg =
          "message" in json
            ? (json as { message?: string }).message
            : undefined;
        throw new Error(msg ?? "APIエラーが発生しました");
      }

      setResults(json.data);

      // ジオコーディングを非同期で並行実行（リスト表示はブロックしない）
      setGeocoding(true);
      const geocodePromises = json.data.map(async (transaction) => {
        const address = [
          transaction.Prefecture,
          transaction.Municipality,
          transaction.DistrictName,
        ]
          .filter(Boolean)
          .join("");

        const coord = await geocodeAddress(address);
        if (coord) {
          setGeoPoints((prev) => [
            ...prev,
            { lat: coord.lat, lng: coord.lng, transaction },
          ]);
        }
      });

      Promise.allSettled(geocodePromises).finally(() => setGeocoding(false));
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "予期せぬエラーが発生しました"
      );
      setGeocoding(false);
    } finally {
      setLoading(false);
    }
  }

  const hasResults = results !== null && results.length > 0;

  return (
    <div className="flex flex-col gap-6">
      <SearchForm onSearch={handleSearch} loading={loading} />

      {/* モバイル：タブ切り替え */}
      {hasResults && (
        <div className="flex overflow-hidden rounded-lg border border-gray-200 bg-white lg:hidden">
          <TabButton
            label={`一覧 (${results?.length ?? 0}件)`}
            active={activeTab === "list"}
            onClick={() => setActiveTab("list")}
          />
          <TabButton
            label={`地図 (${geoPoints.length}件)`}
            active={activeTab === "map"}
            onClick={() => setActiveTab("map")}
          />
        </div>
      )}

      {/* コンテンツエリア */}
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-5 lg:items-start">
        {/* 一覧パネル */}
        <div
          className={`lg:col-span-2 ${
            hasResults && activeTab !== "list" ? "hidden lg:block" : ""
          }`}
        >
          <ResultList results={results} loading={loading} error={error} />
        </div>

        {/* 地図パネル */}
        <div
          className={`lg:col-span-3 ${
            hasResults && activeTab !== "map" ? "hidden lg:block" : ""
          }`}
        >
          <MapView points={geoPoints} geocoding={geocoding} />
        </div>
      </div>
    </div>
  );
}

function TabButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
        active
          ? "bg-blue-600 text-white"
          : "bg-white text-gray-600 hover:bg-gray-50"
      }`}
    >
      {label}
    </button>
  );
}
