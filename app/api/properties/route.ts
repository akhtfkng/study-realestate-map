import { type NextRequest } from "next/server";
import type { PropertiesApiResponse } from "@/lib/types/property";
import mockData from "@/mocks/properties.json";

const REINFOLIB_BASE_URL =
  "https://www.reinfolib.mlit.go.jp/ex-api/external/XIT001";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const prefecture = searchParams.get("prefecture");
  const city = searchParams.get("city");
  const year = searchParams.get("year");
  const quarter = searchParams.get("quarter");

  if (!prefecture || !city || !year || !quarter) {
    return Response.json(
      { status: "error", message: "prefecture, city, year, quarter は必須です" },
      { status: 400 }
    );
  }

  if (process.env.USE_MOCK === "true") {
    return Response.json(mockData as PropertiesApiResponse);
  }

  const apiKey = process.env.REINFOLIB_API_KEY;
  if (!apiKey) {
    return Response.json(
      { status: "error", message: "APIキーが設定されていません" },
      { status: 500 }
    );
  }

  const url = new URL(REINFOLIB_BASE_URL);
  url.searchParams.set("year", year);
  url.searchParams.set("quarter", quarter);
  url.searchParams.set("area", prefecture);
  url.searchParams.set("city", city);

  const res = await fetch(url.toString(), {
    headers: { "Ocp-Apim-Subscription-Key": apiKey },
  });

  if (!res.ok) {
    return Response.json(
      { status: "error", message: `APIエラー: ${res.status}` },
      { status: res.status }
    );
  }

  const data: PropertiesApiResponse = await res.json();
  return Response.json(data);
}
