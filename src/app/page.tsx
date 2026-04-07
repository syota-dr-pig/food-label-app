"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadProducts, deleteProduct, saveProduct } from "@/lib/storage";
import type { Product } from "@/lib/types";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setProducts(loadProducts());
  }, []);

  const handleDelete = (product: Product) => {
    if (!confirm(`"${product.name}"を削除しますか？この操作は元に戻せません。`)) return;
    deleteProduct(product.id);
    setProducts(loadProducts());
  };

  const handleDuplicate = (product: Product) => {
    const newProduct: Product = {
      ...product,
      id: crypto.randomUUID(),
      name: `${product.name}（コピー）`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveProduct(newProduct);
    setProducts(loadProducts());
  };

  if (!mounted) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">あなたの商品</h1>
        <Link
          href="/products/new"
          className="inline-flex items-center gap-1 px-4 py-2 bg-[var(--color-cta)] text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity duration-150 cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          新規作成
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-16 text-[var(--color-text-muted)]">
          <p className="text-lg mb-2">まだ商品がありません</p>
          <p className="text-sm mb-6">「＋新規作成」から始めましょう！</p>
          <Link
            href="/products/new"
            className="inline-flex items-center gap-1 px-6 py-3 bg-[var(--color-cta)] text-white font-medium rounded-lg hover:opacity-90 transition-opacity duration-150 cursor-pointer"
          >
            新規作成
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {products
            .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
            .map((product) => (
              <div
                key={product.id}
                className="bg-white border border-gray-200 rounded-lg p-4"
              >
                <div className="mb-2">
                  <h2 className="font-semibold text-base">{product.name}</h2>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    {product.categoryName} / {product.totalWeightG}g
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)] mt-1">
                    更新: {new Date(product.updatedAt).toLocaleDateString("ja-JP")}
                  </p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Link
                    href={`/products/${product.id}/edit`}
                    className="px-3 py-1.5 text-xs border border-gray-300 rounded hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                  >
                    編集
                  </Link>
                  <Link
                    href={`/products/${product.id}/ingredients`}
                    className="px-3 py-1.5 text-xs bg-[var(--color-primary)] text-white rounded hover:opacity-90 transition-opacity duration-150 cursor-pointer"
                  >
                    ラベル表示
                  </Link>
                  <button
                    onClick={() => handleDuplicate(product)}
                    className="px-3 py-1.5 text-xs border border-gray-300 rounded hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                  >
                    複製
                  </button>
                  <button
                    onClick={() => handleDelete(product)}
                    className="px-3 py-1.5 text-xs text-[var(--color-error)] border border-red-200 rounded hover:bg-red-50 transition-colors duration-150 cursor-pointer"
                  >
                    削除
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
