'use client';

import { useState } from 'react';

export default function ExcelTest({ onResult }: { onResult: (ok: boolean) => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTest = async () => {
    setLoading(true);
    setError(null);
    try {
      const ExcelJS = (await import('exceljs')).default;
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet('成分表示');

      sheet.columns = [
        { header: '項目', key: 'item', width: 20 },
        { header: '値', key: 'value', width: 15 },
      ];

      sheet.addRow({ item: '名称', value: '洋生菓子' });
      sheet.addRow({ item: '原材料名', value: '小麦粉、砂糖、卵、バター' });
      sheet.addRow({ item: '内容量', value: '400g' });
      sheet.addRow({ item: '', value: '' });
      sheet.addRow({ item: '■栄養成分表示（100gあたり）', value: '' });
      sheet.addRow({ item: '熱量', value: '320kcal' });
      sheet.addRow({ item: 'たんぱく質', value: '6.2g' });
      sheet.addRow({ item: '脂質', value: '12.5g' });
      sheet.addRow({ item: '炭水化物', value: '45.8g' });
      sheet.addRow({ item: '食塩相当量', value: '0.30g' });

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'poc-label-test.xlsx';
      a.click();
      URL.revokeObjectURL(url);
      onResult(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      onResult(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={handleTest}
        disabled={loading}
        style={{
          padding: '8px 16px',
          background: loading ? '#94a3b8' : '#10b981',
          color: 'white',
          border: 'none',
          borderRadius: 6,
          cursor: loading ? 'not-allowed' : 'pointer',
        }}
      >
        {loading ? '生成中...' : 'Excelを生成してダウンロード'}
      </button>
      {error && <p style={{ color: '#ef4444', marginTop: 8, fontSize: 14 }}>Error: {error}</p>}
    </div>
  );
}
