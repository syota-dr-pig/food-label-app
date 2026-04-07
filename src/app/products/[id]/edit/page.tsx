"use client";

import { use } from "react";
import ProductForm from "@/components/ProductForm";

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">商品情報の編集</h1>
      <ProductForm productId={id} />
    </div>
  );
}
