"use client";

import { use, useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { getProduct, saveProduct } from "@/lib/storage";
import { getAllIngredients, searchIngredients } from "@/lib/ingredients";
import type { Product, Ingredient, ProductIngredient } from "@/lib/types";

export default function IngredientsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [product, setProduct] = useState<Product | null>(null);
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([]);
  const [query, setQuery] = useState("");
  const [amountG, setAmountG] = useState("");
  const [candidates, setCandidates] = useState<Ingredient[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(-1);
  const [selectedIngredient, setSelectedIngredient] = useState<Ingredient | null>(null);
  const [saved, setSaved] = useState(false);
  const amountRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const p = getProduct(id);
    if (p) setProduct(p);
    setAllIngredients(getAllIngredients());
  }, [id]);

  const persistProduct = useCallback(
    (updated: Product) => {
      setProduct(updated);
      saveProduct(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    },
    []
  );

  const handleSearch = (value: string) => {
    setQuery(value);
    setSelectedIngredient(null);
    setSelectedIdx(-1);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (value.length >= 2) {
        setCandidates(searchIngredients(value, allIngredients));
      } else {
        setCandidates([]);
      }
    }, 300);
  };

  const handleSelectCandidate = (ing: Ingredient) => {
    setSelectedIngredient(ing);
    setQuery(ing.name);
    setCandidates([]);
    setSelectedIdx(-1);
    amountRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (candidates.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((prev) => Math.min(prev + 1, candidates.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" && selectedIdx >= 0) {
      e.preventDefault();
      handleSelectCandidate(candidates[selectedIdx]);
    }
  };

  const handleAdd = () => {
    if (!product || !selectedIngredient || !amountG) return;
    const amount = parseFloat(amountG);
    if (isNaN(amount) || amount <= 0) return;

    const newIngredient: ProductIngredient = {
      ingredientId: selectedIngredient.id,
      amountG: amount,
    };

    const updated: Product = {
      ...product,
      ingredients: [...product.ingredients, newIngredient],
      updatedAt: new Date().toISOString(),
    };

    persistProduct(updated);
    setQuery("");
    setAmountG("");
    setSelectedIngredient(null);
    setCandidates([]);
  };

  const handleAmountKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd();
    }
  };

  const handleRemove = (index: number) => {
    if (!product) return;
    const updated: Product = {
      ...product,
      ingredients: product.ingredients.filter((_, i) => i !== index),
      updatedAt: new Date().toISOString(),
    };
    persistProduct(updated);
  };

  const handleAmountChange = (index: number, value: string) => {
    if (!product) return;
    const amount = parseFloat(value);
    if (isNaN(amount) || amount <= 0) return;
    const ingredients = [...product.ingredients];
    ingredients[index] = { ...ingredients[index], amountG: amount };
    const updated: Product = {
      ...product,
      ingredients,
      updatedAt: new Date().toISOString(),
    };
    persistProduct(updated);
  };

  if (!product) return <p className="text-[var(--color-text-muted)]">読み込み中...</p>;

  const sortedIngredients = [...product.ingredients].sort(
    (a, b) => b.amountG - a.amountG
  );

  const totalAmount = product.ingredients.reduce((sum, pi) => sum + pi.amountG, 0);
  const percentage = product.totalWeightG > 0 ? (totalAmount / product.totalWeightG) * 100 : 0;

  const barColor =
    percentage > 100
      ? "bg-[var(--color-error)]"
      : percentage >= 80
        ? "bg-[var(--color-success)]"
        : "bg-[var(--color-primary)]";

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Link
          href={`/products/${id}/edit`}
          className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer"
        >
          ← 戻る
        </Link>
        <h1 className="text-xl font-bold">
          {product.name}（{product.totalWeightG}g{(product.pieceCount ?? 1) > 1 ? ` ÷ ${product.pieceCount}個` : ""}）
        </h1>
      </div>

      {/* 検索・追加エリア */}
      <div className="mb-6">
        <p className="text-sm font-medium mb-2">原材料を追加</p>
        <div className="flex gap-2 relative">
          <div className="flex-1 relative">
            <input
              type="text"
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="原材料を検索（2文字以上）"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
            />
            {candidates.length > 0 && (
              <ul className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-md z-20 max-h-60 overflow-y-auto">
                {candidates.map((c, i) => (
                  <li
                    key={c.id}
                    onClick={() => handleSelectCandidate(c)}
                    className={`px-3 py-2.5 text-sm cursor-pointer flex justify-between ${
                      i === selectedIdx
                        ? "bg-blue-100 text-[var(--color-primary)] font-medium"
                        : "text-[var(--color-text)] hover:bg-blue-50"
                    }`}
                  >
                    <span>{c.name}</span>
                    <span className="text-xs text-slate-600">
                      {c.category}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <input
            ref={amountRef}
            type="number"
            value={amountG}
            onChange={(e) => setAmountG(e.target.value)}
            onKeyDown={handleAmountKeyDown}
            placeholder="g"
            min="0.1"
            step="0.1"
            className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
          />
          <button
            onClick={handleAdd}
            disabled={!selectedIngredient || !amountG}
            className="px-3 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            +
          </button>
        </div>
      </div>

      {/* 登録済み原材料リスト */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium">登録済み原材料（重量順）</p>
          {saved && (
            <span className="text-xs text-[var(--color-success)]">
              自動保存済み
            </span>
          )}
        </div>

        {sortedIngredients.length === 0 ? (
          <p className="text-sm text-[var(--color-text-muted)] py-4">
            原材料が追加されていません
          </p>
        ) : (
          <div className="space-y-2">
            {sortedIngredients.map((pi, displayIdx) => {
              const realIdx = product.ingredients.findIndex(
                (orig) =>
                  orig.ingredientId === pi.ingredientId &&
                  orig.amountG === pi.amountG
              );
              const master = allIngredients.find(
                (ing) => ing.id === pi.ingredientId
              );
              return (
                <div
                  key={`${pi.ingredientId}-${displayIdx}`}
                  className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg px-3 py-2"
                >
                  <span className="text-xs text-[var(--color-text-muted)] w-5 text-right">
                    {displayIdx + 1}
                  </span>
                  <span className="flex-1 text-sm">
                    {master?.name ?? pi.ingredientId}
                    {master?.isComposite && (
                      <span
                        className="ml-1 text-xs text-[var(--color-primary)]"
                        title="複合原材料"
                      >
                        ⓘ
                      </span>
                    )}
                  </span>
                  <input
                    type="number"
                    defaultValue={pi.amountG}
                    min="0.1"
                    step="0.1"
                    onBlur={(e) => handleAmountChange(realIdx, e.target.value)}
                    className="w-20 px-2 py-1 border border-gray-200 rounded text-sm text-right focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]"
                  />
                  <span className="text-xs text-[var(--color-text-muted)]">g</span>
                  <button
                    onClick={() => handleRemove(realIdx)}
                    className="text-[var(--color-text-muted)] hover:text-[var(--color-error)] transition-colors duration-150 cursor-pointer p-1"
                    aria-label="削除"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 合計重量プログレスバー */}
      <div className="mb-6">
        <div className="flex justify-between text-sm mb-1">
          <span>
            合計: {Math.round(totalAmount * 10) / 10}g / {product.totalWeightG}g
          </span>
          <span>{Math.round(percentage)}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full ${barColor} rounded-full transition-all duration-300`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
        {percentage > 100 && (
          <p className="text-xs text-[var(--color-error)] mt-1">
            原材料の合計({Math.round(totalAmount)}g)が総重量({product.totalWeightG}g)を超えています
          </p>
        )}
      </div>

      {/* ナビゲーション */}
      <div className="flex justify-between">
        <Link
          href={`/products/${id}/edit`}
          className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
        >
          ← 商品情報
        </Link>
        <Link
          href={product.ingredients.length > 0 ? `/products/${id}/preview` : "#"}
          className={`px-6 py-2 text-sm font-medium rounded-lg transition-opacity duration-150 cursor-pointer ${
            product.ingredients.length > 0
              ? "bg-[var(--color-cta)] text-white hover:opacity-90"
              : "bg-gray-200 text-gray-400 pointer-events-none"
          }`}
          title={product.ingredients.length === 0 ? "原材料を追加してください" : ""}
        >
          ラベル生成 →
        </Link>
      </div>
    </div>
  );
}
