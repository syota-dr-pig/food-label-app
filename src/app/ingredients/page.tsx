"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { loadCustomIngredients, saveCustomIngredients } from "@/lib/storage";
import { getAllIngredients } from "@/lib/ingredients";
import allergensData from "@/data/allergens.json";
import type { Ingredient, Allergen } from "@/lib/types";

const allergens: Allergen[] = allergensData as Allergen[];

const CATEGORIES = [
  "粉類",
  "糖類",
  "油脂類",
  "卵類",
  "乳製品",
  "チョコ・ココア",
  "ナッツ・種実類",
  "果物・フルーツ",
  "香料・フレーバー",
  "膨張剤・添加物",
  "調味料",
  "その他",
];

export default function IngredientsPage() {
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([]);
  const [customIngredients, setCustomIngredients] = useState<Ingredient[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [formName, setFormName] = useState("");
  const [formDisplayName, setFormDisplayName] = useState("");
  const [formCategory, setFormCategory] = useState(CATEGORIES[0]);
  const [formEnergy, setFormEnergy] = useState("");
  const [formProtein, setFormProtein] = useState("");
  const [formFat, setFormFat] = useState("");
  const [formCarbs, setFormCarbs] = useState("");
  const [formSalt, setFormSalt] = useState("");
  const [formAllergenIds, setFormAllergenIds] = useState<number[]>([]);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setAllIngredients(getAllIngredients());
    setCustomIngredients(loadCustomIngredients());
  }, []);

  const filteredMaster = allIngredients
    .filter((i) => !i.isUserAdded)
    .filter(
      (i) =>
        searchQuery.length < 1 ||
        i.name.includes(searchQuery) ||
        i.displayName.includes(searchQuery) ||
        i.category.includes(searchQuery)
    );

  const filteredCustom = customIngredients.filter(
    (i) =>
      searchQuery.length < 1 ||
      i.name.includes(searchQuery) ||
      i.displayName.includes(searchQuery) ||
      i.category.includes(searchQuery)
  );

  const resetForm = () => {
    setFormName("");
    setFormDisplayName("");
    setFormCategory(CATEGORIES[0]);
    setFormEnergy("");
    setFormProtein("");
    setFormFat("");
    setFormCarbs("");
    setFormSalt("");
    setFormAllergenIds([]);
    setFormErrors({});
    setEditingId(null);
  };

  const openNewModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (ing: Ingredient) => {
    setFormName(ing.name);
    setFormDisplayName(ing.displayName);
    setFormCategory(ing.category);
    setFormEnergy(ing.nutrition.energyKcal ? String(ing.nutrition.energyKcal) : "");
    setFormProtein(ing.nutrition.proteinG ? String(ing.nutrition.proteinG) : "");
    setFormFat(ing.nutrition.fatG ? String(ing.nutrition.fatG) : "");
    setFormCarbs(ing.nutrition.carbsG ? String(ing.nutrition.carbsG) : "");
    setFormSalt(ing.nutrition.saltG ? String(ing.nutrition.saltG) : "");
    setFormAllergenIds([...ing.allergenIds]);
    setFormErrors({});
    setEditingId(ing.id);
    setShowModal(true);
  };

  const validateForm = (): boolean => {
    const errs: Record<string, string> = {};
    if (!formName.trim()) errs.name = "原材料名を入力してください";
    if (!formDisplayName.trim()) errs.displayName = "表示名を入力してください";

    // Check duplicate name (excluding current editing item)
    const existing = allIngredients.find(
      (i) => i.name === formName.trim() && i.id !== editingId
    );
    if (existing) errs.name = "同じ名前の原材料が既に存在します";

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const ingredient: Ingredient = {
      id: editingId ?? `custom_${Date.now()}`,
      name: formName.trim(),
      displayName: formDisplayName.trim(),
      category: formCategory,
      isComposite: false,
      nutrition: {
        energyKcal: formEnergy ? parseFloat(formEnergy) : 0,
        proteinG: formProtein ? parseFloat(formProtein) : 0,
        fatG: formFat ? parseFloat(formFat) : 0,
        carbsG: formCarbs ? parseFloat(formCarbs) : 0,
        saltG: formSalt ? parseFloat(formSalt) : 0,
      },
      allergenIds: formAllergenIds,
      source: "user",
      isUserAdded: true,
    };

    let updated: Ingredient[];
    if (editingId) {
      updated = customIngredients.map((i) =>
        i.id === editingId ? ingredient : i
      );
    } else {
      updated = [...customIngredients, ingredient];
    }

    saveCustomIngredients(updated);
    setCustomIngredients(updated);
    setAllIngredients(getAllIngredients());
    setShowModal(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    if (!confirm("この原材料を削除しますか？")) return;
    const updated = customIngredients.filter((i) => i.id !== id);
    saveCustomIngredients(updated);
    setCustomIngredients(updated);
    setAllIngredients(getAllIngredients());
  };

  const toggleAllergen = (id: number) => {
    setFormAllergenIds((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Link
          href="/"
          className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer"
        >
          ← 戻る
        </Link>
        <h1 className="text-xl font-bold">原材料マスタ</h1>
      </div>

      {/* 検索＋新規追加 */}
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="原材料を検索..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
        />
        <button
          onClick={openNewModal}
          className="px-4 py-2 bg-[var(--color-cta)] text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity duration-150 cursor-pointer whitespace-nowrap"
        >
          + 新規追加
        </button>
      </div>

      {/* ユーザー追加分 */}
      {filteredCustom.length > 0 && (
        <div className="mb-6">
          <p className="text-sm font-medium text-[var(--color-text-muted)] mb-2">
            ユーザー追加分（編集可）
          </p>
          <div className="space-y-2">
            {filteredCustom.map((ing) => (
              <div
                key={ing.id}
                className="flex items-center justify-between bg-white border border-gray-200 rounded-lg px-3 py-2"
              >
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-medium">{ing.name}</span>
                  <span className="text-xs text-[var(--color-text-muted)] ml-2">
                    {ing.category}
                  </span>
                  {ing.nutrition.energyKcal > 0 && (
                    <span className="text-xs text-[var(--color-text-muted)] ml-2">
                      {ing.nutrition.energyKcal}kcal/100g
                    </span>
                  )}
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => openEditModal(ing)}
                    className="px-2 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                  >
                    編集
                  </button>
                  <button
                    onClick={() => handleDelete(ing.id)}
                    className="px-2 py-1 text-xs text-[var(--color-error)] border border-red-200 rounded hover:bg-red-50 transition-colors duration-150 cursor-pointer"
                  >
                    削除
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 標準マスタ */}
      <div className="mb-6">
        <p className="text-sm font-medium text-[var(--color-text-muted)] mb-2">
          標準マスタ（編集不可）— {filteredMaster.length}件
        </p>
        <div className="space-y-1">
          {filteredMaster.map((ing) => (
            <div
              key={ing.id}
              className="flex items-center bg-white border border-gray-100 rounded px-3 py-1.5"
            >
              <span className="text-sm flex-1">{ing.name}</span>
              <span className="text-xs text-[var(--color-text-muted)] mx-2">
                {ing.category}
              </span>
              <span className="text-xs text-[var(--color-text-muted)]">
                {ing.nutrition.energyKcal}kcal
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* モーダル */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-lg font-bold mb-4">
              {editingId ? "原材料を編集" : "原材料を追加"}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  原材料名 <span className="text-[var(--color-error)]">*</span>
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="例：自家製紅茶パウダー"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
                />
                {formErrors.name && (
                  <p className="text-xs text-[var(--color-error)] mt-1">
                    {formErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  表示名（ラベルに表示）{" "}
                  <span className="text-[var(--color-error)]">*</span>
                </label>
                <input
                  type="text"
                  value={formDisplayName}
                  onChange={(e) => setFormDisplayName(e.target.value)}
                  placeholder="例：紅茶"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
                />
                {formErrors.displayName && (
                  <p className="text-xs text-[var(--color-error)] mt-1">
                    {formErrors.displayName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  カテゴリ
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent cursor-pointer"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">
                  栄養成分（100gあたり、任意）
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: "熱量(kcal)", value: formEnergy, set: setFormEnergy },
                    { label: "たんぱく質(g)", value: formProtein, set: setFormProtein },
                    { label: "脂質(g)", value: formFat, set: setFormFat },
                    { label: "炭水化物(g)", value: formCarbs, set: setFormCarbs },
                    { label: "食塩相当量(g)", value: formSalt, set: setFormSalt },
                  ].map((f) => (
                    <div key={f.label}>
                      <label className="block text-xs text-[var(--color-text-muted)] mb-0.5">
                        {f.label}
                      </label>
                      <input
                        type="number"
                        value={f.value}
                        onChange={(e) => f.set(e.target.value)}
                        min="0"
                        step="0.1"
                        className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">アレルゲン（該当するものを選択）</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {allergens.map((a) => (
                    <label
                      key={a.id}
                      className="flex items-center gap-1.5 text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={formAllergenIds.includes(a.id)}
                        onChange={() => toggleAllergen(a.id)}
                        className="w-3.5 h-3.5 rounded border-gray-300 text-[var(--color-primary)] focus:ring-[var(--color-primary)] cursor-pointer"
                      />
                      <span>
                        {a.name}
                        {a.type === "mandatory" && (
                          <span className="text-[var(--color-error)]">*</span>
                        )}
                      </span>
                    </label>
                  ))}
                </div>
                <p className="text-xs text-[var(--color-text-muted)] mt-1">
                  <span className="text-[var(--color-error)]">*</span> は特定原材料（表示義務）
                </p>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
              >
                キャンセル
              </button>
              <button
                onClick={handleSave}
                className="px-6 py-2 text-sm bg-[var(--color-primary)] text-white font-medium rounded-lg hover:opacity-90 transition-opacity duration-150 cursor-pointer"
              >
                {editingId ? "更新" : "追加"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
