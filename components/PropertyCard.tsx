import { formatPrice, formatArea } from "@/lib/utils/format";
import type { PropertyTransaction, PropertyType } from "@/lib/types/property";

const TYPE_BADGE: Record<PropertyType, { label: string; className: string }> = {
  "中古マンション等": {
    label: "マンション等",
    className: "bg-blue-100 text-blue-700",
  },
  "宅地(土地と建物)": {
    label: "土地＋建物",
    className: "bg-green-100 text-green-700",
  },
  "宅地(土地)": {
    label: "土地",
    className: "bg-amber-100 text-amber-700",
  },
  農地: { label: "農地", className: "bg-teal-100 text-teal-700" },
  林地: { label: "林地", className: "bg-emerald-100 text-emerald-700" },
};

interface Props {
  transaction: PropertyTransaction;
}

export default function PropertyCard({ transaction: t }: Props) {
  const badge = TYPE_BADGE[t.Type] ?? {
    label: t.Type,
    className: "bg-gray-100 text-gray-600",
  };

  const location = [t.Prefecture, t.Municipality, t.DistrictName]
    .filter(Boolean)
    .join(" ");

  const displayArea =
    t.Type === "宅地(土地)"
      ? formatArea(t.Area)
      : formatArea(t.TotalFloorArea || t.Area);

  return (
    <div className="flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      {/* ヘッダー */}
      <div className="flex items-start justify-between gap-3 px-4 py-3">
        <div className="min-w-0 flex-1">
          <span
            className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${badge.className}`}
          >
            {badge.label}
          </span>
          <p className="mt-1.5 truncate text-sm font-semibold text-gray-900">
            {location}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-lg font-bold leading-tight text-blue-700">
            {formatPrice(t.TradePrice)}
          </p>
          <p className="mt-0.5 text-xs text-gray-400">{t.Period}</p>
        </div>
      </div>

      {/* 区切り線 */}
      <hr className="border-gray-100" />

      {/* 詳細情報 */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 px-4 py-3 text-xs">
        <InlineDetail label="面積" value={displayArea} />
        {t.FloorPlan && <InlineDetail label="間取り" value={t.FloorPlan} />}
        {t.BuildingYear && (
          <InlineDetail label="建築年" value={t.BuildingYear} />
        )}
        {t.Structure && <InlineDetail label="構造" value={t.Structure} />}
        {t.CityPlanning && (
          <InlineDetail label="都市計画" value={t.CityPlanning} />
        )}
        {t.Renovation && <InlineDetail label="改装" value={t.Renovation} />}
      </div>
    </div>
  );
}

function InlineDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-1 overflow-hidden">
      <span className="shrink-0 text-gray-400">{label}</span>
      <span className="truncate font-medium text-gray-700">{value}</span>
    </div>
  );
}
