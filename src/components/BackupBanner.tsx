"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadBackupMeta } from "@/lib/storage";

export default function BackupBanner() {
  const [daysSinceBackup, setDaysSinceBackup] = useState<number | null>(null);

  useEffect(() => {
    const meta = loadBackupMeta();
    if (!meta.lastExportDate) {
      setDaysSinceBackup(null);
      return;
    }
    const last = new Date(meta.lastExportDate);
    const now = new Date();
    const diffMs = now.getTime() - last.getTime();
    setDaysSinceBackup(Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  }, []);

  // 7日以上 or 一度もバックアップしていない（ただし商品がある場合のみ表示）
  const shouldShow = daysSinceBackup === null || daysSinceBackup >= 7;

  // 初回レンダリング前は非表示（SSR対策）
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted || !shouldShow) return null;

  const message =
    daysSinceBackup === null
      ? "まだバックアップが行われていません"
      : `バックアップが${daysSinceBackup}日間行われていません`;

  return (
    <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-sm text-amber-800 flex items-center justify-between">
      <span>{message}</span>
      <Link
        href="/data"
        className="text-[var(--color-primary)] font-medium hover:underline cursor-pointer ml-2 whitespace-nowrap"
      >
        バックアップする
      </Link>
    </div>
  );
}
