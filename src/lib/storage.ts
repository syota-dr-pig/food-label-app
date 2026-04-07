import type {
  ProductsData,
  Product,
  CustomIngredientsData,
  Ingredient,
  BackupMeta,
} from "./types";

const KEYS = {
  products: "foodlabel_products",
  customIngredients: "foodlabel_custom_ingredients",
  backupMeta: "foodlabel_backup_meta",
} as const;

const SCHEMA_VERSION = 1;

function getItem<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function setItem(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

// --- Products ---

function defaultProductsData(): ProductsData {
  return { schemaVersion: SCHEMA_VERSION, products: [] };
}

export function loadProducts(): Product[] {
  return getItem<ProductsData>(KEYS.products, defaultProductsData()).products;
}

export function saveProducts(products: Product[]): void {
  const data: ProductsData = { schemaVersion: SCHEMA_VERSION, products };
  setItem(KEYS.products, data);
}

export function saveProduct(product: Product): void {
  const products = loadProducts();
  const idx = products.findIndex((p) => p.id === product.id);
  if (idx >= 0) {
    products[idx] = product;
  } else {
    products.push(product);
  }
  saveProducts(products);
}

export function deleteProduct(id: string): void {
  saveProducts(loadProducts().filter((p) => p.id !== id));
}

export function getProduct(id: string): Product | undefined {
  return loadProducts().find((p) => p.id === id);
}

// --- Custom Ingredients ---

function defaultCustomData(): CustomIngredientsData {
  return { schemaVersion: SCHEMA_VERSION, ingredients: [] };
}

export function loadCustomIngredients(): Ingredient[] {
  return getItem<CustomIngredientsData>(
    KEYS.customIngredients,
    defaultCustomData()
  ).ingredients;
}

export function saveCustomIngredients(ingredients: Ingredient[]): void {
  const data: CustomIngredientsData = {
    schemaVersion: SCHEMA_VERSION,
    ingredients,
  };
  setItem(KEYS.customIngredients, data);
}

// --- Backup Meta ---

export function loadBackupMeta(): BackupMeta {
  return getItem<BackupMeta>(KEYS.backupMeta, { lastExportDate: null });
}

export function saveBackupMeta(meta: BackupMeta): void {
  setItem(KEYS.backupMeta, meta);
}

// --- Export / Import ---

export function exportAllData(): string {
  const products = getItem<ProductsData>(
    KEYS.products,
    defaultProductsData()
  );
  const custom = getItem<CustomIngredientsData>(
    KEYS.customIngredients,
    defaultCustomData()
  );
  return JSON.stringify({ products, customIngredients: custom }, null, 2);
}

export function importAllData(json: string): { success: boolean; error?: string } {
  try {
    const parsed = JSON.parse(json);
    if (!parsed.products?.schemaVersion || !parsed.customIngredients?.schemaVersion) {
      return { success: false, error: "ファイル形式が正しくありません" };
    }
    if (
      parsed.products.schemaVersion > SCHEMA_VERSION ||
      parsed.customIngredients.schemaVersion > SCHEMA_VERSION
    ) {
      return {
        success: false,
        error: "このファイルは新しいバージョン形式のため読み込めません",
      };
    }
    setItem(KEYS.products, parsed.products);
    setItem(KEYS.customIngredients, parsed.customIngredients);
    return { success: true };
  } catch {
    return { success: false, error: "ファイル形式が正しくありません" };
  }
}

// --- Clear ---

export function clearAllData(): void {
  localStorage.removeItem(KEYS.products);
  localStorage.removeItem(KEYS.customIngredients);
  localStorage.removeItem(KEYS.backupMeta);
}

// --- Storage usage ---

export function getStorageUsage(): { usedBytes: number; totalBytes: number } {
  let used = 0;
  for (const key of Object.values(KEYS)) {
    const val = localStorage.getItem(key);
    if (val) used += val.length * 2; // UTF-16
  }
  return { usedBytes: used, totalBytes: 5 * 1024 * 1024 };
}
