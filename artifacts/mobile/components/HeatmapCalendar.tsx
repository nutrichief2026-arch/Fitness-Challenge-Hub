import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface HeatmapCalendarProps {
  dates: string[];
  color?: string;
  weeks?: number;
}

const DAY_SIZE = 14;
const GAP = 3;

export function HeatmapCalendar({
  dates,
  color = "#FF6B35",
  weeks = 16,
}: HeatmapCalendarProps) {
  const colors = useColors();
  const dateSet = useMemo(() => new Set(dates), [dates]);

  const grid = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const totalDays = weeks * 7;
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - (totalDays - 1));

    const columns: { date: string; active: boolean }[][] = [];
    let col: { date: string; active: boolean }[] = [];

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      const str = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      col.push({ date: str, active: dateSet.has(str) });
      if (col.length === 7) {
        columns.push(col);
        col = [];
      }
    }
    if (col.length > 0) columns.push(col);

    return columns;
  }, [dateSet, weeks]);

  const dayLabels = ["M", "W", "F", "S"];
  const dayLabelIndices = [0, 2, 4, 6];

  return (
    <View>
      <View style={styles.wrapper}>
        <View style={styles.dayLabels}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <Text
              key={i}
              style={[
                styles.dayLabel,
                {
                  color: dayLabelIndices.includes(i)
                    ? colors.mutedForeground
                    : "transparent",
                },
              ]}
            >
              {dayLabels[dayLabelIndices.indexOf(i)] ?? " "}
            </Text>
          ))}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.grid}
        >
          {grid.map((col, ci) => (
            <View key={ci} style={styles.column}>
              {col.map((cell, ri) => (
                <View
                  key={ri}
                  style={[
                    styles.cell,
                    {
                      backgroundColor: cell.active
                        ? color
                        : colors.secondary,
                      borderColor: cell.active
                        ? color + "60"
                        : colors.border,
                    },
                  ]}
                />
              ))}
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={styles.legend}>
        <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Less</Text>
        {[0, 0.25, 0.5, 0.75, 1].map((opacity, i) => (
          <View
            key={i}
            style={[
              styles.legendCell,
              {
                backgroundColor:
                  opacity === 0 ? colors.secondary : color,
                opacity: opacity === 0 ? 1 : 0.3 + opacity * 0.7,
              },
            ]}
          />
        ))}
        <Text style={[styles.legendText, { color: colors.mutedForeground }]}>More</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    gap: 6,
  },
  dayLabels: {
    gap: GAP,
    paddingTop: 1,
  },
  dayLabel: {
    width: 10,
    height: DAY_SIZE,
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
  },
  grid: {
    flexDirection: "row",
    gap: GAP,
  },
  column: {
    gap: GAP,
  },
  cell: {
    width: DAY_SIZE,
    height: DAY_SIZE,
    borderRadius: 3,
    borderWidth: 0.5,
  },
  legend: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
    justifyContent: "flex-end",
  },
  legendCell: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  legendText: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
  },
});
