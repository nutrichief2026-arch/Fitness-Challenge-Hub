import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeatmapCalendar } from "@/components/HeatmapCalendar";
import { ProgressRing } from "@/components/ProgressRing";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function ProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    checkIns,
    currentStreak,
    longestStreak,
    totalCheckIns,
    completedChallengesCount,
    getActiveChallenges,
    getCompletedChallenges,
    getChallengeById,
    getChallengeProgress,
    userChallenges,
  } = useApp();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const allDates = useMemo(() => checkIns.map((c) => c.date), [checkIns]);

  const activeChallenges = getActiveChallenges();
  const completedChallenges = getCompletedChallenges();

  const stats = [
    { label: "Current Streak", value: currentStreak, unit: "days", color: "#FF6B35", icon: "zap" },
    { label: "Longest Streak", value: longestStreak, unit: "days", color: "#FFD700", icon: "star" },
    { label: "Days Active", value: totalCheckIns, unit: "total", color: "#00D9B5", icon: "activity" },
    { label: "Completed", value: completedChallengesCount, unit: "challenges", color: "#22C55E", icon: "check-circle" },
  ] as const;

  const weeklyData = useMemo(() => {
    const weeks: { label: string; count: number }[] = [];
    for (let w = 7; w >= 0; w--) {
      const end = new Date();
      end.setDate(end.getDate() - w * 7);
      const start = new Date(end);
      start.setDate(start.getDate() - 6);
      const count = allDates.filter((d) => {
        const date = new Date(d);
        return date >= start && date <= end;
      }).length;
      const label = w === 0 ? "This wk" : `${w}w ago`;
      weeks.push({ label, count });
    }
    return weeks;
  }, [allDates]);

  const maxWeekCount = Math.max(...weeklyData.map((w) => w.count), 1);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.foreground }]}>Progress</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
        Your fitness journey at a glance
      </Text>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        {stats.map((s) => (
          <View
            key={s.label}
            style={[
              styles.statCard,
              { backgroundColor: colors.card, borderColor: s.color + "30" },
            ]}
          >
            <View style={[styles.statIcon, { backgroundColor: s.color + "20" }]}>
              <Feather name={s.icon} size={18} color={s.color} />
            </View>
            <Text style={[styles.statNum, { color: colors.foreground }]}>
              {s.value}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              {s.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Activity Heatmap */}
      <View
        style={[
          styles.section,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Activity Heatmap
          </Text>
          <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
            Last 16 weeks
          </Text>
        </View>
        <HeatmapCalendar dates={allDates} color={colors.primary} weeks={16} />
      </View>

      {/* Weekly Chart */}
      <View
        style={[
          styles.section,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Weekly Activity
          </Text>
          <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
            Days active per week
          </Text>
        </View>
        <View style={styles.barChart}>
          {weeklyData.map((w, i) => (
            <View key={i} style={styles.barItem}>
              <View style={styles.barWrap}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: Math.max(4, (w.count / maxWeekCount) * 80),
                      backgroundColor:
                        i === weeklyData.length - 1
                          ? colors.primary
                          : colors.primary + "50",
                      borderRadius: 4,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.barLabel, { color: colors.mutedForeground }]}>
                {w.label}
              </Text>
              {w.count > 0 && (
                <Text style={[styles.barValue, { color: colors.foreground }]}>
                  {w.count}
                </Text>
              )}
            </View>
          ))}
        </View>
      </View>

      {/* Active Challenges Progress */}
      {activeChallenges.length > 0 && (
        <View>
          <Text style={[styles.listTitle, { color: colors.foreground }]}>
            Active Challenges
          </Text>
          {activeChallenges.map((uc) => {
            const challenge = getChallengeById(uc.challengeId);
            if (!challenge) return null;
            const progress = getChallengeProgress(uc.id);
            return (
              <View
                key={uc.id}
                style={[
                  styles.challengeRow,
                  {
                    backgroundColor: colors.card,
                    borderColor: challenge.categoryColor + "30",
                  },
                ]}
              >
                <ProgressRing
                  progress={progress}
                  size={60}
                  strokeWidth={6}
                  color={challenge.categoryColor}
                  trackColor={colors.secondary}
                >
                  <Text style={[styles.ringText, { color: colors.foreground }]}>
                    {Math.round(progress * 100)}%
                  </Text>
                </ProgressRing>
                <View style={styles.challengeInfo}>
                  <Text
                    style={[styles.challengeName, { color: colors.foreground }]}
                    numberOfLines={1}
                  >
                    {challenge.title}
                  </Text>
                  <Text
                    style={[styles.challengeProgress, { color: colors.mutedForeground }]}
                  >
                    {uc.completedDayIndices.length} / {challenge.durationDays} days
                  </Text>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${Math.round(progress * 100)}%`,
                          backgroundColor: challenge.categoryColor,
                        },
                      ]}
                    />
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Completed */}
      {completedChallenges.length > 0 && (
        <View>
          <Text style={[styles.listTitle, { color: colors.foreground }]}>
            Completed Challenges
          </Text>
          {completedChallenges.map((uc) => {
            const challenge = getChallengeById(uc.challengeId);
            if (!challenge) return null;
            return (
              <View
                key={uc.id}
                style={[
                  styles.completedRow,
                  { backgroundColor: colors.card, borderColor: "#22C55E30" },
                ]}
              >
                <View style={[styles.completedIcon, { backgroundColor: "#22C55E20" }]}>
                  <Feather name="check-circle" size={20} color="#22C55E" />
                </View>
                <View style={styles.challengeInfo}>
                  <Text style={[styles.challengeName, { color: colors.foreground }]}>
                    {challenge.title}
                  </Text>
                  <Text style={[styles.challengeProgress, { color: colors.mutedForeground }]}>
                    {challenge.durationDays} days — {challenge.difficulty}
                  </Text>
                </View>
                <View style={[styles.completeBadge, { backgroundColor: "#22C55E20" }]}>
                  <Text style={[styles.completeText, { color: "#22C55E" }]}>Done</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {totalCheckIns === 0 && (
        <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="bar-chart-2" size={40} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No data yet</Text>
          <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
            Start a challenge and check in daily to see your progress here.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 16 },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: -6 },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  statCard: {
    width: "47%",
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  statNum: { fontSize: 28, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  section: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  sectionHeader: { gap: 2 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  sectionSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  barChart: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
    height: 100,
  },
  barItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    height: "100%",
    justifyContent: "flex-end",
  },
  barWrap: {
    flex: 1,
    justifyContent: "flex-end",
    width: "100%",
    alignItems: "center",
  },
  bar: { width: "100%" },
  barLabel: { fontSize: 8, fontFamily: "Inter_400Regular", textAlign: "center" },
  barValue: { fontSize: 9, fontFamily: "Inter_600SemiBold" },
  listTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  challengeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 8,
  },
  challengeInfo: { flex: 1, gap: 4 },
  challengeName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  challengeProgress: { fontSize: 12, fontFamily: "Inter_400Regular" },
  progressTrack: {
    height: 4,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 2 },
  ringText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  completedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 8,
  },
  completedIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  completeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  completeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  emptyState: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 32,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  emptySub: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
});
