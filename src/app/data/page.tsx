"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  exportAllData,
  importAllData,
  clearAllData,
  loadProducts,
  loadBackupMeta,
  saveBackupMeta,
  getStorageUsage,
} from "@/lib/storage";

export default function DataPage() {
  const [productCount, setProductCount] = useState(0);
  const [usedKB, setUsedKB] = useState(0);
  const [totalKB, setTotalKB] = useState(0);
  const [lastBackup, setLastBackup] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [mounted, setMounted] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = () => {
    setProductCount(loadProducts().length);
    const usage = getStorageUsage();
    setUsedKB(Math.round(usage.usedBytes / 1024));
    setTotalKB(Math.round(usage.totalBytes / 1024));
    setLastBackup(loadBackupMeta().lastExportDate);
  };

  useEffect(() => {
    setMounted(true);
    refresh();
  }, []);

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const handleExport = () => {
    const json = exportAllData();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const date = new Date().toISOString().slice(0, 10);
    a.download = `food-label-backup_${date}.json`;
    a.click();
    URL.revokeObjectURL(url);

    saveBackupMeta({ lastExportDate: new Date().toISOString() });
    refresh();
    showMessage("success", "バックアップファイルをダウンロードしました");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = importAllData(reader.result as string);
      if (result.success) {
        refresh();
        showMessage("success", "データを復元しました");
      } else {
        showMessage("error", result.error ?? "インポートに失敗しました");
      }
    };
    reader.readAsText(file);

    // Reset file input
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleClear = () => {
    if (
      !confirm(
        "すべてのデータ（商品・ユーザー追加原材料）を削除します。この操作は元に戻せません。\n\n本当に削除しますか？"
      )
    )
      return;
    if (!confirm("最終確認：本当にすべてのデータを削除しますか？")) return;

    clearAllData();
    refresh();
    showMessage("success", "すべてのデータを削除しました");
  };

  if (!mounted) return null;

  const daysSinceBackup = lastBackup
    ? Math.floor(
        (Date.now() - new Date(lastBackup).getTime()) / (1000 * 60 * 60 * 24)
      )
    : null;

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Link
          href="/"
          className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer"
        >
          ← 戻る
        </Link>
        <h1 className="text-xl font-bold">データ管理</h1>
      </div>

      {/* メッセージ */}
      {message && (
        <div
          className={`mb-4 p-3 rounded-lg text-sm ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* エクスポート */}
      <div className="mb-6 bg-white border border-gray-200 rounded-lg p-4">
        <h2 className="font-medium mb-2">データのバックアップ</h2>
        <p className="text-sm text-[var(--color-text-muted)] mb-3">
          商品データをJSON形式でエクスポートします。別のPCへの移行にも使えます。
        </p>

        <div className="space-y-1 text-sm mb-4">
          <p>
            登録商品数:{" "}
            <span className="font-medium">{productCount}件</span>
          </p>
          <p>
            データサイズ:{" "}
            <span className="font-medium">
              約{usedKB}KB / {totalKB}KB
            </span>
          </p>
          <p>
            最終バックアップ:{" "}
            <span className="font-medium">
              {lastBackup
                ? `${new Date(lastBackup).toLocaleDateString("ja-JP")}（${daysSinceBackup}日前）`
                : "未実施"}
            </span>
          </p>
        </div>

        <button
          onClick={handleExport}
          className="px-4 py-2 text-sm bg-[var(--color-primary)] text-white font-medium rounded-lg hover:opacity-90 transition-opacity duration-150 cursor-pointer"
        >
          エクスポート（JSONダウンロード）
        </button>
      </div>

      {/* インポート */}
      <div className="mb-6 bg-white border border-gray-200 rounded-lg p-4">
        <h2 className="font-medium mb-2">データの復元</h2>
        <p className="text-sm text-[var(--color-text-muted)] mb-3">
          エクスポートしたJSONファイルをインポートします。
        </p>
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800 mb-4">
          現在のデータは全て上書きされます。インポート前に現在のデータのバックアップを取ることをおすすめします。
        </div>

        <input
          ref={fileRef}
          type="file"
          accept=".json"
          onChange={handleImport}
          className="hidden"
        />
        <button
          onClick={() => fileRef.current?.click()}
          className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
        >
          インポート（JSONアップロード）
        </button>
      </div>

      {/* クリア */}
      <div className="mb-6 bg-white border border-gray-200 rounded-lg p-4">
        <h2 className="font-medium mb-2">データの初期化</h2>
        <p className="text-sm text-[var(--color-text-muted)] mb-3">
          すべての商品データとユーザー追加原材料を削除します。
        </p>
        <button
          onClick={handleClear}
          className="px-4 py-2 text-sm text-white bg-[var(--color-error)] font-medium rounded-lg hover:opacity-90 transition-opacity duration-150 cursor-pointer"
        >
          全データを削除
        </button>
      </div>

      {/* 説明 */}
      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
        データはこのブラウザに保存されています。ブラウザのキャッシュを削除するとデータも消えます。定期的なバックアップをおすすめします。
      </div>
    </div>
  );
}
