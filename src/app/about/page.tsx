"use client";

import Link from "next/link";

export default function AboutPage() {
  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Link
          href="/"
          className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer"
        >
          ← 戻る
        </Link>
        <h1 className="text-xl font-bold">このツールについて</h1>
      </div>

      <div className="space-y-6">
        {/* 概要 */}
        <section className="bg-white border border-gray-200 rounded-lg p-4">
          <h2 className="font-medium mb-2">food-label-app とは</h2>
          <p className="text-sm leading-relaxed text-[var(--color-text)]">
            焼き菓子・ケーキ類の製造者向けに、食品表示法に準拠した成分表示ラベルを自動生成する無料ツールです。
            原材料と使用量を入力するだけで、原材料表示・アレルゲン表示・栄養成分表示を自動で作成します。
          </p>
        </section>

        {/* データソース */}
        <section className="bg-white border border-gray-200 rounded-lg p-4">
          <h2 className="font-medium mb-2">使用データソース</h2>
          <ul className="text-sm space-y-2 text-[var(--color-text)]">
            <li>
              <span className="font-medium">栄養成分：</span>
              文部科学省「日本食品標準成分表2020年版（八訂）」
            </li>
            <li>
              <span className="font-medium">アレルゲン：</span>
              消費者庁「食品表示基準」特定原材料等28品目（2025年改正対応）
            </li>
            <li>
              <span className="font-medium">表示ルール：</span>
              消費者庁「食品表示基準Q&A」に基づくロジック
            </li>
          </ul>
        </section>

        {/* 免責事項 */}
        <section className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="font-medium mb-2 text-red-800">
            免責事項（必ずお読みください）
          </h2>
          <div className="text-sm leading-relaxed text-red-800 space-y-3">
            <p>
              本ツールが生成する栄養成分表示は、日本食品標準成分表2020年版（八訂）の数値に基づく
              <strong>計算値（推定値）</strong>
              です。実際の製品の栄養成分値とは異なる場合があります。
            </p>
            <p>
              食品表示法では計算値による栄養成分表示が認められていますが、
              <strong>誤差許容範囲は±20%</strong>
              です。生成されたラベルには「この表示値は目安です」の注記が自動付記されます。
            </p>
            <p>
              <strong>
                アレルゲン表示については、必ず実際に使用する原材料のパッケージ等で特定原材料の含有を確認してください。
              </strong>
              本ツールのマスタデータに登録されていないアレルゲンが含まれている可能性があります。
            </p>
            <p>
              本ツールの利用により生じたいかなる損害についても、開発者は一切の責任を負いません。
              最終的なラベル内容の確認・承認は、利用者ご自身の責任で行ってください。
            </p>
            <p>
              食品表示の正確性について不明な点がある場合は、管轄の保健所または食品表示診断士にご相談ください。
            </p>
          </div>
        </section>

        {/* データ保存 */}
        <section className="bg-white border border-gray-200 rounded-lg p-4">
          <h2 className="font-medium mb-2">データの保存について</h2>
          <div className="text-sm leading-relaxed text-[var(--color-text)] space-y-2">
            <p>
              本ツールのデータはすべてお使いのブラウザ内（LocalStorage）に保存されます。
              サーバーへのデータ送信は一切行いません。
            </p>
            <p>
              ブラウザのキャッシュ・データを削除すると保存データも消えるため、
              「データ管理」画面から定期的にバックアップを取ることをおすすめします。
            </p>
          </div>
        </section>

        {/* バージョン */}
        <section className="text-center text-sm text-[var(--color-text-muted)] py-4">
          <p>food-label-app v1.0.0</p>
          <p>養豚DXスタジオ</p>
        </section>
      </div>
    </div>
  );
}
