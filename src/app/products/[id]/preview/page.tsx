"use client";

import { use, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { getProduct } from "@/lib/storage";
import { getAllIngredients } from "@/lib/ingredients";
import { generateLabel } from "@/lib/labelGenerator";
import type { Product, Ingredient, GeneratedLabel } from "@/lib/types";

const LabelPdf = dynamic(() => import("@/components/LabelPdf"), { ssr: false });

type OutputFormat = "pdf-a7" | "pdf-a6" | "excel";

export default function PreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [product, setProduct] = useState<Product | null>(null);
  const [label, setLabel] = useState<GeneratedLabel | null>(null);
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([]);
  const [confirmed, setConfirmed] = useState(false);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("pdf-a7");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const p = getProduct(id);
    if (p) {
      setProduct(p);
      const ings = getAllIngredients();
      setAllIngredients(ings);
      setLabel(generateLabel(p, ings));
    }
  }, [id]);

  const handleDownloadPdf = useCallback(async () => {
    if (!label) return;
    setDownloading(true);
    try {
      const { pdf } = await import("@react-pdf/renderer");
      const pageSize = outputFormat === "pdf-a7" ? "A7" : "A6";
      const blob = await pdf(
        <LabelPdf label={label} pageSize={pageSize} />
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${label.productName}_ラベル.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert("PDF生成に失敗しました: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setDownloading(false);
    }
  }, [label, outputFormat]);

  const handleDownloadExcel = useCallback(async () => {
    if (!label) return;
    setDownloading(true);
    try {
      const ExcelJS = (await import("exceljs")).default;
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet("成分表示ラベル");

      sheet.columns = [
        { header: "項目", key: "item", width: 25 },
        { header: "内容", key: "value", width: 50 },
      ];

      sheet.addRow({ item: "名称", value: label.categoryName });
      sheet.addRow({ item: "原材料名", value: label.ingredientText });
      if (label.allergenText) {
        sheet.addRow({ item: "アレルゲン", value: label.allergenText });
      }
      sheet.addRow({ item: "内容量", value: `${label.contentWeightG}g` });

      if (label.showNutrition && label.nutritionPer100g) {
        sheet.addRow({ item: "", value: "" });
        sheet.addRow({
          item: "■栄養成分表示（100gあたり）",
          value: "",
        });
        const n = label.nutritionPer100g;
        sheet.addRow({ item: "熱量", value: `${n.energyKcal}kcal` });
        sheet.addRow({ item: "たんぱく質", value: `${n.proteinG}g` });
        sheet.addRow({ item: "脂質", value: `${n.fatG}g` });
        sheet.addRow({ item: "炭水化物", value: `${n.carbsG}g` });
        sheet.addRow({ item: "食塩相当量", value: `${n.saltG}g` });

        if (label.nutritionPerServing && label.servingSizeG) {
          sheet.addRow({ item: "", value: "" });
          sheet.addRow({
            item: `■栄養成分表示（1食${label.servingSizeG}gあたり）`,
            value: "",
          });
          const ns = label.nutritionPerServing;
          sheet.addRow({ item: "熱量", value: `${ns.energyKcal}kcal` });
          sheet.addRow({ item: "たんぱく質", value: `${ns.proteinG}g` });
          sheet.addRow({ item: "脂質", value: `${ns.fatG}g` });
          sheet.addRow({ item: "炭水化物", value: `${ns.carbsG}g` });
          sheet.addRow({ item: "食塩相当量", value: `${ns.saltG}g` });
        }

        sheet.addRow({ item: "", value: "" });
        sheet.addRow({
          item: "※この表示値は日本食品標準成分表2020年版（八訂）に基づく計算値であり、目安です。",
          value: "",
        });
      }

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${label.productName}_ラベル.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert("Excel生成に失敗しました: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setDownloading(false);
    }
  }, [label]);

  const handleDownload = () => {
    if (outputFormat === "excel") {
      handleDownloadExcel();
    } else {
      handleDownloadPdf();
    }
  };

  if (!product || !label) {
    return <p className="text-[var(--color-text-muted)]">読み込み中...</p>;
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Link
          href={`/products/${id}/ingredients`}
          className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer"
        >
          ← 戻る
        </Link>
        <h1 className="text-xl font-bold">ラベルプレビュー</h1>
      </div>

      {/* ラベルプレビュー */}
      <div className="mb-6">
        <div className="bg-white border-2 border-gray-300 rounded-lg p-6 text-sm leading-relaxed">
          <div className="space-y-2">
            <div className="flex">
              <span className="w-20 shrink-0 font-medium">名称</span>
              <span>：{label.categoryName}</span>
            </div>
            <div className="flex">
              <span className="w-20 shrink-0 font-medium">原材料名</span>
              <span>：{label.ingredientText}</span>
            </div>
            {label.allergenText && (
              <div className="pl-20">
                <span className="text-[var(--color-text)]">
                  {label.allergenText}
                </span>
              </div>
            )}
            <div className="flex">
              <span className="w-20 shrink-0 font-medium">内容量</span>
              <span>：{label.contentWeightG}g</span>
            </div>
          </div>

          {label.showNutrition && label.nutritionPer100g && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="font-medium mb-2">
                ■栄養成分表示（100gあたり）
              </p>
              <NutritionTable nutrition={label.nutritionPer100g} />

              {label.nutritionPerServing && label.servingSizeG && (
                <>
                  <p className="font-medium mb-2 mt-4">
                    ■栄養成分表示（1食{label.servingSizeG}gあたり）
                  </p>
                  <NutritionTable nutrition={label.nutritionPerServing} />
                </>
              )}

              <p className="text-xs text-[#DC2626] mt-3">
                ※この表示値は日本食品標準成分表2020年版（八訂）に基づく計算値であり、目安です。
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 警告表示 */}
      {label.warnings.length > 0 && (
        <div className="mb-6 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm font-medium text-amber-800 mb-1">
            警告
          </p>
          <ul className="text-sm text-amber-700 space-y-1">
            {label.warnings.map((w, i) => (
              <li key={i}>・{w}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 出力形式選択 */}
      <div className="mb-6">
        <p className="text-sm font-medium mb-2">出力形式</p>
        <div className="space-y-2">
          {(
            [
              { value: "pdf-a7", label: "PDF（A7 74×105mm）" },
              { value: "pdf-a6", label: "PDF（A6 105×148mm）" },
              { value: "excel", label: "Excel（.xlsx）" },
            ] as { value: OutputFormat; label: string }[]
          ).map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 cursor-pointer"
            >
              <input
                type="radio"
                name="outputFormat"
                value={opt.value}
                checked={outputFormat === opt.value}
                onChange={() => setOutputFormat(opt.value)}
                className="w-4 h-4 text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
              />
              <span className="text-sm">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 確認チェックボックス（FR-012） */}
      <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="w-5 h-5 mt-0.5 rounded border-gray-300 text-[var(--color-primary)] focus:ring-[var(--color-primary)] cursor-pointer shrink-0"
          />
          <span className="text-sm text-red-800 leading-relaxed">
            このラベルは自動計算による参考情報です。アレルゲン表示は必ず実物の原材料パッケージでご確認ください。
          </span>
        </label>
      </div>

      {/* ナビゲーション */}
      <div className="flex justify-between">
        <Link
          href={`/products/${id}/ingredients`}
          className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
        >
          ← 原材料を修正
        </Link>
        <button
          onClick={handleDownload}
          disabled={!confirmed || downloading}
          className={`px-6 py-2 text-sm font-medium rounded-lg transition-opacity duration-150 cursor-pointer ${
            confirmed && !downloading
              ? "bg-[var(--color-cta)] text-white hover:opacity-90"
              : "bg-gray-200 text-gray-400 cursor-not-allowed"
          }`}
        >
          {downloading ? "生成中..." : "ダウンロード"}
        </button>
      </div>
    </div>
  );
}

function NutritionTable({ nutrition }: { nutrition: import("@/lib/types").Nutrition }) {
  const rows = [
    { label: "熱量", value: `${nutrition.energyKcal}kcal` },
    { label: "たんぱく質", value: `${nutrition.proteinG}g` },
    { label: "脂質", value: `${nutrition.fatG}g` },
    { label: "炭水化物", value: `${nutrition.carbsG}g` },
    { label: "食塩相当量", value: `${nutrition.saltG}g` },
  ];

  return (
    <div className="space-y-1">
      {rows.map((r) => (
        <div key={r.label} className="flex justify-between text-sm px-2">
          <span>{r.label}</span>
          <span>{r.value}</span>
        </div>
      ))}
    </div>
  );
}
