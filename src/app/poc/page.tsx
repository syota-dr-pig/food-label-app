'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

const PdfTest = dynamic(() => import('./PdfTest'), { ssr: false });
const ExcelTest = dynamic(() => import('./ExcelTest'), { ssr: false });

export default function PocPage() {
  const [pdfOk, setPdfOk] = useState<boolean | null>(null);
  const [excelOk, setExcelOk] = useState<boolean | null>(null);

  return (
    <div style={{ padding: 32, fontFamily: 'sans-serif', maxWidth: 600, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, marginBottom: 24 }}>PoC: react-pdf & exceljs 動作確認</h1>

      <section style={{ marginBottom: 32, padding: 16, border: '1px solid #ddd', borderRadius: 8 }}>
        <h2 style={{ fontSize: 18, marginBottom: 12 }}>1. PDF生成テスト (@react-pdf/renderer)</h2>
        <PdfTest onResult={setPdfOk} />
        <StatusBadge result={pdfOk} />
      </section>

      <section style={{ marginBottom: 32, padding: 16, border: '1px solid #ddd', borderRadius: 8 }}>
        <h2 style={{ fontSize: 18, marginBottom: 12 }}>2. Excel生成テスト (exceljs)</h2>
        <ExcelTest onResult={setExcelOk} />
        <StatusBadge result={excelOk} />
      </section>

      <section style={{ padding: 16, background: '#f0f9ff', borderRadius: 8 }}>
        <h2 style={{ fontSize: 18, marginBottom: 8 }}>判定結果</h2>
        <p>PDF: {pdfOk === null ? '未テスト' : pdfOk ? '✅ OK' : '❌ NG'}</p>
        <p>Excel: {excelOk === null ? '未テスト' : excelOk ? '✅ OK' : '❌ NG'}</p>
      </section>
    </div>
  );
}

function StatusBadge({ result }: { result: boolean | null }) {
  if (result === null) return <p style={{ color: '#6b7280' }}>テスト未実施</p>;
  if (result) return <p style={{ color: '#10b981', fontWeight: 'bold' }}>✅ 動作OK</p>;
  return <p style={{ color: '#ef4444', fontWeight: 'bold' }}>❌ エラー発生</p>;
}
