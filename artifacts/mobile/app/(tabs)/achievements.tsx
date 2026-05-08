import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AchievementBadge } from "@/components/AchievementBadge";
import { useApp } from "@/context/AppContext";
import { ACHIEVEMENTS } from "@/data/achievements";
import { useColors } from "@/hooks/useColors";

export default function AchievementsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { unlockedAchievements } = useApp();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const unlockedCount = unlockedAchievements.length;

  const unlockedMap = useMemo(() => {
    const m: Record<string, string> = {};
    for (const ua of unlockedAchievements) {
      m[ua.achievementId] = ua.unlockedAt;
    }
    return m;
  }, [unlockedAchievements]);

  const sorted = useMemo(() => {
    return [...ACHIEVEMENTS].sort((a, b) => {
      const aU = !!unlockedMap[a.id];
      const bU = !!unlockedMap[b.id];
      if (aU && !bU) return -1;
      if (!aU && bU) return 1;
      return 0;
    });
  }, [unlockedMap]);

  const pairs = useMemo(() => {
    const rows: (typeof ACHIEVEMENTS)[] = [];
    for (let i = 0; i < sorted.length; i += 2) {
      rows.push(sorted.slice(i, i + 2));
    }
    return rows;
  }, [sorted]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={pairs}
        keyExtractor={(_, i) => `row-${i}`}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPad + 16, paddingBottom: 100 },
        ]}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>Achievements</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              {unlockedCount} / {ACHIEVEMENTS.length} unlocked
            </Text>

            {/* Progress bar */}
            <View
              style={[
                styles.progressSection,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.progressTop}>
                <View style={styles.progressLabels}>
                  <Feather name="award" size={18} color="#FFD700" />
                  <Text style={[styles.progressTitle, { color: colors.foreground }]}>
                    Collection Progress
                  </Text>
                </View>
                <Text style={[styles.progressCount, { color: "#FFD700" }]}>
                  {unlockedCount}/{ACHIEVEMENTS.length}
                </Text>
              </View>
              <View style={[styles.track, { backgroundColor: colors.secondary }]}>
                <View
                  style={[
                    styles.fill,
                    {
                      width: `${Math.round((unlockedCount / ACHIEVEMENTS.length) * 100)}%`,
                      backgroundColor: "#FFD700",
                    },
                  ]}
                />
              </View>
              <Text style={[styles.progressSub, { color: colors.mutedForeground }]}>
                {ACHIEVEMENTS.length - unlockedCount} achievements remaining
              </Text>
            </View>
          </View>
        }
        renderItem={({ item: row }) => (
          <View style={styles.row}>
            {row.map((ach) => (
              <AchievementBadge
                key={ach.id}
                achievement={ach}
                unlocked={!!unlockedMap[ach.id]}
                unlockedAt={unlockedMap[ach.id]}
              />
            ))}
            {row.length === 1 && <View style={{ flex: 1 }} />}
          </View>
        )}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 0 },
  header: { gap: 12, marginBottom: 16 },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: -6 },
  progressSection: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  progressTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  progressLabels: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  progressTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  progressCount: { fontSize: 16, fontFamily: "Inter_700Bold" },
  track: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: 4 },
  progressSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  row: {
    flexDirection: "row",
    gap: 10,
  },
});
