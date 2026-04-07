import type { Ingredient } from "./types";
import masterIngredients from "@/data/ingredients.json";
import { loadCustomIngredients } from "./storage";

/**
 * マスタ原材料 + ユーザー追加原材料を統合して返す
 */
export function getAllIngredients(): Ingredient[] {
  const master = masterIngredients as Ingredient[];
  const custom = loadCustomIngredients();
  return [...master, ...custom];
}

/**
 * 検索用: ひらがな/カタカナ/漢字の部分一致
 */
export function searchIngredients(
  query: string,
  allIngredients: Ingredient[],
  maxResults = 20
): Ingredient[] {
  if (query.length < 2) return [];

  const normalizedQuery = toHiragana(query.toLowerCase());

  // 内部用カテゴリは検索対象外
  const searchable = allIngredients.filter(
    (ing) => ing.category !== "内部用"
  );

  return searchable
    .filter((ing) => {
      const name = toHiragana(ing.name.toLowerCase());
      const displayName = toHiragana(ing.displayName.toLowerCase());
      const yomi = ing.yomi ? toHiragana(ing.yomi.toLowerCase()) : "";
      return (
        name.includes(normalizedQuery) ||
        displayName.includes(normalizedQuery) ||
        yomi.includes(normalizedQuery)
      );
    })
    .slice(0, maxResults);
}

/**
 * カタカナをひらがなに変換（検索用の正規化）
 */
function toHiragana(str: string): string {
  return str.replace(/[\u30A1-\u30F6]/g, (match) =>
    String.fromCharCode(match.charCodeAt(0) - 0x60)
  );
}
