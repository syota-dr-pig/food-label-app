"use client";

import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import type { GeneratedLabel } from "@/lib/types";

const styles = StyleSheet.create({
  page: {
    padding: 12,
    fontFamily: "Helvetica",
    fontSize: 7,
    lineHeight: 1.5,
  },
  pageA6: {
    padding: 16,
    fontFamily: "Helvetica",
    fontSize: 8,
    lineHeight: 1.5,
  },
  row: {
    flexDirection: "row",
    marginBottom: 2,
  },
  labelCol: {
    width: 55,
    fontWeight: "bold",
  },
  labelColA6: {
    width: 65,
    fontWeight: "bold",
  },
  valueCol: {
    flex: 1,
  },
  divider: {
    borderBottomWidth: 0.5,
    borderBottomColor: "#999",
    marginVertical: 4,
  },
  nutritionTitle: {
    fontWeight: "bold",
    marginBottom: 2,
    marginTop: 4,
  },
  nutritionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    marginBottom: 1,
  },
  note: {
    color: "#DC2626",
    marginTop: 4,
    fontSize: 6,
  },
  noteA6: {
    color: "#DC2626",
    marginTop: 6,
    fontSize: 7,
  },
});

interface Props {
  label: GeneratedLabel;
  pageSize: "A7" | "A6";
}

export default function LabelPdf({ label, pageSize }: Props) {
  const isA6 = pageSize === "A6";
  const pageStyle = isA6 ? styles.pageA6 : styles.page;
  const labelColStyle = isA6 ? styles.labelColA6 : styles.labelCol;
  const noteStyle = isA6 ? styles.noteA6 : styles.note;

  return (
    <Document>
      <Page size={pageSize} style={pageStyle}>
        <View>
          <View style={styles.row}>
            <Text style={labelColStyle}>名称</Text>
            <Text style={styles.valueCol}>：{label.categoryName}</Text>
          </View>
          <View style={styles.row}>
            <Text style={labelColStyle}>原材料名</Text>
            <Text style={styles.valueCol}>：{label.ingredientText}</Text>
          </View>
          {label.allergenText && (
            <View style={{ ...styles.row, paddingLeft: isA6 ? 65 : 55 }}>
              <Text>{label.allergenText}</Text>
            </View>
          )}
          <View style={styles.row}>
            <Text style={labelColStyle}>内容量</Text>
            <Text style={styles.valueCol}>：{label.contentWeightG}g</Text>
          </View>

          {label.showNutrition && label.nutritionPer100g && (
            <>
              <View style={styles.divider} />
              <Text style={styles.nutritionTitle}>
                ■栄養成分表示（100gあたり）
              </Text>
              <NutritionRows nutrition={label.nutritionPer100g} />

              {label.nutritionPerServing && label.servingSizeG && (
                <>
                  <Text style={{ ...styles.nutritionTitle, marginTop: 4 }}>
                    ■栄養成分表示（1食{label.servingSizeG}gあたり）
                  </Text>
                  <NutritionRows nutrition={label.nutritionPerServing} />
                </>
              )}

              <Text style={noteStyle}>
                ※この表示値は日本食品標準成分表2020年版（八訂）に基づく計算値であり、目安です。
              </Text>
            </>
          )}
        </View>
      </Page>
    </Document>
  );
}

function NutritionRows({
  nutrition,
}: {
  nutrition: import("@/lib/types").Nutrition;
}) {
  const rows = [
    { label: "熱量", value: `${nutrition.energyKcal}kcal` },
    { label: "たんぱく質", value: `${nutrition.proteinG}g` },
    { label: "脂質", value: `${nutrition.fatG}g` },
    { label: "炭水化物", value: `${nutrition.carbsG}g` },
    { label: "食塩相当量", value: `${nutrition.saltG}g` },
  ];

  return (
    <>
      {rows.map((r) => (
        <View key={r.label} style={styles.nutritionRow}>
          <Text>{r.label}</Text>
          <Text>{r.value}</Text>
        </View>
      ))}
    </>
  );
}
