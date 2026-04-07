export interface Nutrition {
  energyKcal: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
  saltG: number;
}

export interface Ingredient {
  id: string;
  name: string;
  yomi?: string;
  displayName: string;
  category: string;
  isComposite: boolean;
  nutrition: Nutrition;
  allergenIds: number[];
  source: string;
  isUserAdded?: boolean;
}

export interface Allergen {
  id: number;
  name: string;
  type: "mandatory" | "recommended";
  displayOrder: number;
}

export interface CompositeIngredient {
  parentId: string;
  children: { childId: string; ratio: number }[];
}

export interface FoodCategory {
  name: string;
  displayCategory: string;
}

export interface ProductIngredient {
  ingredientId: string;
  amountG: number;
}

export interface Product {
  id: string;
  name: string;
  categoryName: string;
  totalWeightG: number;
  pieceCount: number;
  servingSizeG: number | null;
  showNutrition: boolean;
  ingredients: ProductIngredient[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductsData {
  schemaVersion: number;
  products: Product[];
}

export interface CustomIngredientsData {
  schemaVersion: number;
  ingredients: Ingredient[];
}

export interface BackupMeta {
  lastExportDate: string | null;
}

export interface GeneratedLabel {
  productName: string;
  categoryName: string;
  totalWeightG: number;
  pieceCount: number;
  contentWeightG: number;
  servingSizeG: number | null;
  ingredientText: string;
  allergenText: string;
  showNutrition: boolean;
  nutritionPer100g: Nutrition | null;
  nutritionPerServing: Nutrition | null;
  warnings: string[];
}
