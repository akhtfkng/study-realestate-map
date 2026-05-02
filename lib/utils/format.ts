/** 円単位の数値文字列を「8,500万円」「2億8,000万円」形式に変換する */
export function formatPrice(priceStr: string): string {
  const price = parseInt(priceStr, 10);
  if (isNaN(price) || price === 0) return "非公開";

  if (price >= 100_000_000) {
    const oku = Math.floor(price / 100_000_000);
    const man = Math.floor((price % 100_000_000) / 10_000);
    return man > 0
      ? `${oku}億${man.toLocaleString()}万円`
      : `${oku}億円`;
  }

  const man = price / 10_000;
  return `${man.toLocaleString()}万円`;
}

/** ㎡単位の数値文字列を「65㎡」形式に変換する */
export function formatArea(areaStr: string): string {
  if (!areaStr) return "－";
  return `${areaStr}㎡`;
}

/** 利用可能な年のリストを新しい順で返す（2005〜2024） */
export function getAvailableYears(): number[] {
  const years: number[] = [];
  for (let y = 2024; y >= 2005; y--) {
    years.push(y);
  }
  return years;
}
