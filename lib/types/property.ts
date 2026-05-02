// 国交省 不動産情報ライブラリ XIT001 APIのレスポンス型

export type PropertyType =
  | "宅地(土地)"
  | "宅地(土地と建物)"
  | "中古マンション等"
  | "農地"
  | "林地";

export type Region = "住宅地" | "商業地" | "工業地" | "調整区域等" | "";

/** XIT001 APIの1件分のレスポンスフィールド */
export interface PropertyTransaction {
  Type: PropertyType;
  Region: Region;
  MunicipalityCode: string;
  Prefecture: string;
  Municipality: string;
  DistrictName: string;
  TradePrice: string;
  PricePerUnit: string;
  FloorPlan: string;
  Area: string;
  UnitPrice: string;
  LandShape: string;
  Frontage: string;
  TotalFloorArea: string;
  BuildingYear: string;
  Structure: string;
  Use: string;
  Purpose: string;
  Direction: string;
  Classification: string;
  Breadth: string;
  CityPlanning: string;
  CoverageRatio: string;
  FloorAreaRatio: string;
  Period: string;
  Renovation: string;
  Remarks: string;
}

/** XIT001 APIのレスポンス全体 */
export interface PropertiesApiResponse {
  status: "OK" | "error";
  data: PropertyTransaction[];
}

/** 検索フォームのパラメータ */
export interface SearchParams {
  prefecture: string;
  city: string;
  year: string;
  quarter: string;
}

/** ジオコーディング済みの取引データ */
export interface GeoPoint {
  lat: number;
  lng: number;
  transaction: PropertyTransaction;
}
