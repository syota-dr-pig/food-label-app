"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { saveProduct, getProduct } from "@/lib/storage";
import foodCategoriesData from "@/data/foodCategories.json";
import type { Product, FoodCategory } from "@/lib/types";

const foodCategories: FoodCategory[] = foodCategoriesData as FoodCategory[];

interface Props {
  productId?: string;
}

export default function ProductForm({ productId }: Props) {
  const router = useRouter();
  const isEdit = !!productId;

  const [name, setName] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [totalWeightG, setTotalWeightG] = useState("");
  const [pieceCount, setPieceCount] = useState("1");
  const [servingSizeG, setServingSizeG] = useState("");
  const [showNutrition, setShowNutrition] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEdit) {
      const product = getProduct(productId);
      if (product) {
        setName(product.name);
        setCategoryName(product.categoryName);
        setTotalWeightG(String(product.totalWeightG));
        setPieceCount(String(product.pieceCount ?? 1));
        setServingSizeG(product.servingSizeG ? String(product.servingSizeG) : "");
        setShowNutrition(product.showNutrition);
      }
    }
  }, [isEdit, productId]);

  const handleNameChange = (value: string) => {
    setName(value);
    const match = foodCategories.find((fc) => fc.name === value);
    if (match) {
      setCategoryName(match.displayCategory);
    }
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "商品名を入力してください";
    if (name.length > 50) errs.name = "50文字以内で入力してください";
    if (!categoryName.trim()) errs.category = "カテゴリを入力してください";
    const weight = parseFloat(totalWeightG);
    if (!totalWeightG || isNaN(weight) || weight < 0.1) {
      errs.weight = "0.1g以上で入力してください";
    }
    const pieces = parseInt(pieceCount);
    if (!pieceCount || isNaN(pieces) || pieces < 1) {
      errs.pieceCount = "1以上の整数で入力してください";
    }
    if (servingSizeG) {
      const serving = parseFloat(servingSizeG);
      if (isNaN(serving) || serving < 0.1) {
        errs.serving = "0.1g以上で入力してください";
      } else if (serving > weight) {
        errs.serving = "総重量以下で入力してください";
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const now = new Date().toISOString();
    const existing = isEdit ? getProduct(productId) : undefined;

    const product: Product = {
      id: existing?.id ?? crypto.randomUUID(),
      name: name.trim(),
      categoryName: categoryName.trim(),
      totalWeightG: parseFloat(totalWeightG),
      pieceCount: parseInt(pieceCount) || 1,
      servingSizeG: servingSizeG ? parseFloat(servingSizeG) : null,
      showNutrition,
      ingredients: existing?.ingredients ?? [],
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    saveProduct(product);
    router.push(`/products/${product.id}/ingredients`);
  };

  return (
    <div>
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1">
            商品名 <span className="text-[var(--color-error)]">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="例：紅茶シフォンケーキ"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
            list="product-name-suggestions"
          />
          <datalist id="product-name-suggestions">
            {foodCategories.map((fc) => (
              <option key={fc.name} value={fc.name} />
            ))}
          </datalist>
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            カテゴリマスタにある名前を入力するとカテゴリが自動設定されます
          </p>
          {errors.name && (
            <p className="text-xs text-[var(--color-error)] mt-1">{errors.name}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            カテゴリ（表示名称）<span className="text-[var(--color-error)]">*</span>
          </label>
          <input
            type="text"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            placeholder="例：洋生菓子"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
          />
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            カテゴリは管轄の保健所に確認されることをおすすめします
          </p>
          {errors.category && (
            <p className="text-xs text-[var(--color-error)] mt-1">{errors.category}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            総重量(g) <span className="text-[var(--color-error)]">*</span>
          </label>
          <input
            type="number"
            value={totalWeightG}
            onChange={(e) => setTotalWeightG(e.target.value)}
            placeholder="例：400"
            min="0.1"
            step="0.1"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
          />
          {errors.weight && (
            <p className="text-xs text-[var(--color-error)] mt-1">{errors.weight}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            小分け個数
          </label>
          <input
            type="number"
            value={pieceCount}
            onChange={(e) => setPieceCount(e.target.value)}
            placeholder="例：8"
            min="1"
            step="1"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
          />
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            1ホール分を何個に分けるか。ラベルの内容量は「総重量÷個数」で計算されます
            {totalWeightG && parseInt(pieceCount) > 1 && (
              <span className="text-[var(--color-primary)] font-medium">
                {" "}→ 1個あたり {Math.round((parseFloat(totalWeightG) / parseInt(pieceCount)) * 10) / 10}g
              </span>
            )}
          </p>
          {errors.pieceCount && (
            <p className="text-xs text-[var(--color-error)] mt-1">{errors.pieceCount}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">1食あたりの量(g)</label>
          <input
            type="number"
            value={servingSizeG}
            onChange={(e) => setServingSizeG(e.target.value)}
            placeholder="例：60（任意）"
            min="0.1"
            step="0.1"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
          />
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            設定すると1食あたりの栄養成分も計算します
          </p>
          {errors.serving && (
            <p className="text-xs text-[var(--color-error)] mt-1">{errors.serving}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="showNutrition"
            checked={showNutrition}
            onChange={(e) => setShowNutrition(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-[var(--color-primary)] focus:ring-[var(--color-primary)] cursor-pointer"
          />
          <label htmlFor="showNutrition" className="text-sm cursor-pointer">
            栄養成分表示を含める
          </label>
        </div>
      </div>

      <div className="flex gap-3 mt-8">
        <button
          onClick={() => router.back()}
          className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
        >
          キャンセル
        </button>
        <button
          onClick={handleSubmit}
          className="px-6 py-2 text-sm bg-[var(--color-primary)] text-white font-medium rounded-lg hover:opacity-90 transition-opacity duration-150 cursor-pointer"
        >
          保存して次へ →
        </button>
      </div>
    </div>
  );
}
