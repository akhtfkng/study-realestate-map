"use client";

import { useState } from "react";
import { PREFECTURES } from "@/lib/constants/prefectures";
import { getCities, hasCityData } from "@/lib/constants/cities";
import { getAvailableYears } from "@/lib/utils/format";
import type { SearchParams } from "@/lib/types/property";

interface Props {
  onSearch: (params: SearchParams) => void;
  loading: boolean;
}

export default function SearchForm({ onSearch, loading }: Props) {
  const [prefecture, setPrefecture] = useState("");
  const [city, setCity] = useState("");
  const [year, setYear] = useState("2023");
  const [quarter, setQuarter] = useState("1");

  const cities = getCities(prefecture);
  const noCityData = prefecture !== "" && !hasCityData(prefecture);
  const canSearch =
    prefecture !== "" && city !== "" && year !== "" && quarter !== "";

  function handlePrefectureChange(code: string) {
    setPrefecture(code);
    setCity("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSearch) return;
    onSearch({ prefecture, city, year, quarter });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-gray-200 bg-white shadow-sm"
    >
      {/* フォームヘッダー */}
      <div className="border-b border-gray-100 px-5 py-3.5">
        <h2 className="text-sm font-semibold text-gray-800">検索条件</h2>
      </div>

      {/* フォーム本体 */}
      <div className="p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* 都道府県 */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600">
              都道府県
            </label>
            <select
              value={prefecture}
              onChange={(e) => handlePrefectureChange(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="">選択してください</option>
              {PREFECTURES.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* 市区町村 */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600">
              市区町村
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              disabled={prefecture === "" || noCityData}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400"
            >
              {prefecture === "" && (
                <option value="">都道府県を先に選択</option>
              )}
              {noCityData && (
                <option value="">（現在は東京都のみ対応）</option>
              )}
              {!noCityData && prefecture !== "" && (
                <option value="">選択してください</option>
              )}
              {cities.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* 年 */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600">年</label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              {getAvailableYears().map((y) => (
                <option key={y} value={String(y)}>
                  {y}年
                </option>
              ))}
            </select>
          </div>

          {/* 四半期 */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600">
              四半期
            </label>
            <select
              value={quarter}
              onChange={(e) => setQuarter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="1">第1四半期（1〜3月）</option>
              <option value="2">第2四半期（4〜6月）</option>
              <option value="3">第3四半期（7〜9月）</option>
              <option value="4">第4四半期（10〜12月）</option>
            </select>
          </div>
        </div>

        {/* ボタン行 */}
        <div className="mt-4 flex items-center justify-between">
          {noCityData ? (
            <p className="text-xs text-amber-600">
              ※ 現在は東京都のみ市区町村データに対応しています
            </p>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={!canSearch || loading}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 active:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none"
          >
            {loading ? (
              <>
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                検索中...
              </>
            ) : (
              <>
                <MagnifyingGlassIcon />
                検索
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

function MagnifyingGlassIcon() {
  return (
    <svg
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
      />
    </svg>
  );
}
