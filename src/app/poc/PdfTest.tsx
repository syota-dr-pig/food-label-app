'use client';

import { useState } from 'react';
import { Document, Page, Text, View, StyleSheet, pdf } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: { padding: 30 },
  title: { fontSize: 14, marginBottom: 10 },
  row: { fontSize: 10, marginBottom: 4 },
  note: { fontSize: 8, color: '#DC2626', marginTop: 10 },
});

function SampleLabel() {
  return (
    <Document>
      <Page size="A7" style={styles.page}>
        <View>
          <Text style={styles.title}>名称：洋生菓子</Text>
          <Text style={styles.row}>原材料名：小麦粉、砂糖、卵、バター（乳成分を含む）</Text>
          <Text style={styles.row}>（一部に小麦・卵・乳成分を含む）</Text>
          <Text style={styles.row}>内容量：400g</Text>
          <Text style={{ ...styles.row, marginTop: 8 }}>■栄養成分表示（100gあたり）</Text>
          <Text style={styles.row}>  熱量 320kcal</Text>
          <Text style={styles.row}>  たんぱく質 6.2g</Text>
          <Text style={styles.row}>  脂質 12.5g</Text>
          <Text style={styles.row}>  炭水化物 45.8g</Text>
          <Text style={styles.row}>  食塩相当量 0.30g</Text>
          <Text style={styles.note}>※この表示値は目安です</Text>
        </View>
      </Page>
    </Document>
  );
}

export default function PdfTest({ onResult }: { onResult: (ok: boolean) => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTest = async () => {
    setLoading(true);
    setError(null);
    try {
      const blob = await pdf(<SampleLabel />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'poc-label-test.pdf';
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
          background: loading ? '#94a3b8' : '#2563eb',
          color: 'white',
          border: 'none',
          borderRadius: 6,
          cursor: loading ? 'not-allowed' : 'pointer',
        }}
      >
        {loading ? '生成中...' : 'PDFを生成してダウンロード'}
      </button>
      {error && <p style={{ color: '#ef4444', marginTop: 8, fontSize: 14 }}>Error: {error}</p>}
    </div>
  );
}
