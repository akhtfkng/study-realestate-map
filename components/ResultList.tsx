import PropertyCard from "@/components/PropertyCard";
import type { PropertyTransaction } from "@/lib/types/property";

interface Props {
  results: PropertyTransaction[] | null;
  loading: boolean;
  error: string | null;
}

export default function ResultList({ results, loading, error }: Props) {
  if (loading) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-gray-400">
        <span className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-500" />
        <p className="text-sm">データを取得中...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <p className="text-sm font-semibold text-red-700">
          エラーが発生しました
        </p>
        <p className="mt-1 text-sm text-red-600">{error}</p>
      </div>
    );
  }

  if (results === null) {
    return (
      <div className="flex flex-col items-center gap-2 py-24 text-gray-400">
        <SearchIcon />
        <p className="text-sm">検索条件を入力して「検索」ボタンを押してください</p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center">
        <p className="text-sm font-medium text-gray-600">
          該当する取引データが見つかりませんでした
        </p>
        <p className="mt-1 text-xs text-gray-400">条件を変えて再度検索してください</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-gray-500">
        <span className="font-semibold text-gray-900">{results.length}件</span>
        {" "}の取引データが見つかりました
      </p>
      <div className="flex flex-col gap-2.5">
        {results.map((t, i) => (
          <PropertyCard key={`${t.MunicipalityCode}-${t.Period}-${i}`} transaction={t} />
        ))}
      </div>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      className="h-10 w-10 text-gray-300"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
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
