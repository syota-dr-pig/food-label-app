import type {
  Product,
  Ingredient,
  Allergen,
  CompositeIngredient,
  Nutrition,
  GeneratedLabel,
} from "./types";
import allergensData from "@/data/allergens.json";
import compositeData from "@/data/compositeIngredients.json";

const allergens: Allergen[] = allergensData as Allergen[];
const composites: CompositeIngredient[] = compositeData as CompositeIngredient[];

/**
 * 原材料リストと商品情報からラベルを生成する
 */
export function generateLabel(
  product: Product,
  allIngredients: Ingredient[]
): GeneratedLabel {
  const warnings: string[] = [];

  // 1. 原材料を使用量降順ソート（複合原材料は展開前の配合重量で順位付け）
  const sorted = [...product.ingredients].sort(
    (a, b) => b.amountG - a.amountG
  );

  // 2. 各原材料のマスタ情報取得
  const resolvedItems = sorted.map((pi) => {
    const master = allIngredients.find((ing) => ing.id === pi.ingredientId);
    if (!master) {
      warnings.push(`原材料ID "${pi.ingredientId}" がマスタに見つかりません`);
    }
    return { ...pi, master };
  });

  // 3. 原材料表示文を生成
  const ingredientNames: string[] = [];
  const allAllergenIds = new Set<number>();

  for (const item of resolvedItems) {
    if (!item.master) continue;

    // アレルゲン収集（直接）
    for (const aid of item.master.allergenIds) {
      allAllergenIds.add(aid);
    }

    // 複合原材料展開
    if (item.master.isComposite) {
      const comp = composites.find((c) => c.parentId === item.master!.id);
      if (comp) {
        // 内訳原材料のアレルゲンもマージ
        const childAllergenNames: string[] = [];
        for (const child of comp.children) {
          const childMaster = allIngredients.find(
            (ing) => ing.id === child.childId
          );
          if (childMaster) {
            for (const aid of childMaster.allergenIds) {
              allAllergenIds.add(aid);
              const al = allergens.find((a) => a.id === aid);
              if (al && !childAllergenNames.includes(al.name)) {
                childAllergenNames.push(al.name);
              }
            }
          }
        }
        // 表示: 「バター（乳成分を含む）」形式
        if (childAllergenNames.length > 0) {
          ingredientNames.push(
            `${item.master.displayName}（${childAllergenNames.join("・")}を含む）`
          );
        } else {
          ingredientNames.push(item.master.displayName);
        }
      } else {
        ingredientNames.push(item.master.displayName);
      }
    } else {
      ingredientNames.push(item.master.displayName);
    }
  }

  const ingredientText = ingredientNames.join("、");

  // 4. アレルゲン表示文を生成
  const matchedAllergens = allergens
    .filter((a) => allAllergenIds.has(a.id))
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const allergenText =
    matchedAllergens.length > 0
      ? `（一部に${matchedAllergens.map((a) => a.name).join("・")}を含む）`
      : "";

  // 5. 栄養成分計算
  let nutritionPer100g: Nutrition | null = null;
  let nutritionPerServing: Nutrition | null = null;

  if (product.showNutrition) {
    const totalNutrition: Nutrition = {
      energyKcal: 0,
      proteinG: 0,
      fatG: 0,
      carbsG: 0,
      saltG: 0,
    };

    for (const item of resolvedItems) {
      if (!item.master) continue;
      const n = item.master.nutrition;
      if (
        n.energyKcal === 0 &&
        n.proteinG === 0 &&
        n.fatG === 0 &&
        n.carbsG === 0 &&
        n.saltG === 0 &&
        item.master.category !== "その他" &&
        item.master.category !== "内部用"
      ) {
        warnings.push(
          `${item.master.name}の栄養成分が未登録です。栄養成分表示の精度が低下します`
        );
      }
      const ratio = item.amountG / 100;
      totalNutrition.energyKcal += n.energyKcal * ratio;
      totalNutrition.proteinG += n.proteinG * ratio;
      totalNutrition.fatG += n.fatG * ratio;
      totalNutrition.carbsG += n.carbsG * ratio;
      totalNutrition.saltG += n.saltG * ratio;
    }

    if (product.totalWeightG > 0) {
      const per100 = product.totalWeightG / 100;
      nutritionPer100g = {
        energyKcal: Math.round(totalNutrition.energyKcal / per100),
        proteinG: round1(totalNutrition.proteinG / per100),
        fatG: round1(totalNutrition.fatG / per100),
        carbsG: round1(totalNutrition.carbsG / per100),
        saltG: round2(totalNutrition.saltG / per100),
      };

      if (product.servingSizeG && product.servingSizeG > 0) {
        const perServing = product.totalWeightG / product.servingSizeG;
        nutritionPerServing = {
          energyKcal: Math.round(totalNutrition.energyKcal / perServing),
          proteinG: round1(totalNutrition.proteinG / perServing),
          fatG: round1(totalNutrition.fatG / perServing),
          carbsG: round1(totalNutrition.carbsG / perServing),
          saltG: round2(totalNutrition.saltG / perServing),
        };
      }
    }
  }

  const pieceCount = product.pieceCount ?? 1;
  const contentWeightG = Math.round((product.totalWeightG / pieceCount) * 10) / 10;

  return {
    productName: product.name,
    categoryName: product.categoryName,
    totalWeightG: product.totalWeightG,
    pieceCount,
    contentWeightG,
    servingSizeG: product.servingSizeG,
    ingredientText,
    allergenText,
    showNutrition: product.showNutrition,
    nutritionPer100g,
    nutritionPerServing,
    warnings: [...new Set(warnings)],
  };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
