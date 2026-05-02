import cities13 from "./13.json";

export interface City {
  code: string;
  name: string;
}

const CITIES: Record<string, City[]> = {
  "13": cities13,
};

export function getCities(prefectureCode: string): City[] {
  return CITIES[prefectureCode] ?? [];
}

export function hasCityData(prefectureCode: string): boolean {
  return prefectureCode in CITIES;
}
