import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChallengeCard } from "@/components/ChallengeCard";
import { MotivationCard } from "@/components/MotivationCard";
import { ProgressRing } from "@/components/ProgressRing";
import { StreakDisplay } from "@/components/StreakDisplay";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    currentStreak,
    longestStreak,
    totalCheckIns,
    completedChallengesCount,
    getActiveChallenges,
    getChallengeById,
    getChallengeProgress,
    hasCheckedInToday,
    checkInToday,
  } = useApp();

  const activeChallenges = getActiveChallenges();
  const primaryActive = activeChallenges[0] ?? null;
  const primaryChallenge = primaryActive
    ? getChallengeById(primaryActive.challengeId)
    : null;
  const primaryProgress = primaryActive
    ? getChallengeProgress(primaryActive.id)
    : 0;
  const checkedInToday = primaryActive
    ? hasCheckedInToday(primaryActive.id)
    : false;

  const now = new Date();
  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            {greeting}
          </Text>
          <Text style={[styles.appTitle, { color: colors.foreground }]}>
            DailyFit Challenge
          </Text>
        </View>
        <Pressable
          onPress={() => router.push("/(tabs)/achievements")}
          style={[styles.headerBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Feather name="award" size={20} color={colors.primary} />
        </Pressable>
      </View>

      {/* Stats Row */}
      <View
        style={[styles.statsRow, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <View style={styles.statItem}>
          <StreakDisplay streak={currentStreak} label="Streak" size="md" />
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: colors.foreground }]}>{totalCheckIns}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Total Days</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: colors.foreground }]}>{completedChallengesCount}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Completed</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: colors.foreground }]}>{longestStreak}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Best Streak</Text>
        </View>
      </View>

      {/* Active Challenge Card */}
      {primaryActive && primaryChallenge ? (
        <View>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Active Challenge
          </Text>
          <Pressable
            onPress={() => router.push(`/challenge/${primaryActive.id}`)}
            style={[
              styles.activeCard,
              {
                backgroundColor: colors.card,
                borderColor: primaryChallenge.categoryColor + "40",
              },
            ]}
          >
            <View style={styles.activeCardTop}>
              <View style={styles.activeCardInfo}>
                <View
                  style={[
                    styles.catBadge,
                    { backgroundColor: primaryChallenge.categoryColor + "20" },
                  ]}
                >
                  <Text
                    style={[styles.catText, { color: primaryChallenge.categoryColor }]}
                  >
                    {primaryChallenge.category.toUpperCase()}
                  </Text>
                </View>
                <Text style={[styles.activeTitle, { color: colors.foreground }]}>
                  {primaryChallenge.title}
                </Text>
                <Text style={[styles.activeSub, { color: colors.mutedForeground }]}>
                  {primaryActive.completedDayIndices.length} /{" "}
                  {primaryChallenge.durationDays} days completed
                </Text>
              </View>

              <ProgressRing
                progress={primaryProgress}
                size={90}
                strokeWidth={8}
                color={primaryChallenge.categoryColor}
                trackColor={colors.secondary}
              >
                <Text
                  style={[styles.ringPercent, { color: colors.foreground }]}
                >
                  {Math.round(primaryProgress * 100)}%
                </Text>
              </ProgressRing>
            </View>

            <Pressable
              onPress={() => {
                if (!checkedInToday) checkInToday(primaryActive.id);
              }}
              style={[
                styles.checkInBtn,
                {
                  backgroundColor: checkedInToday
                    ? "#22C55E20"
                    : primaryChallenge.categoryColor,
                  borderColor: checkedInToday
                    ? "#22C55E"
                    : primaryChallenge.categoryColor,
                },
              ]}
            >
              <Feather
                name={checkedInToday ? "check-circle" : "zap"}
                size={18}
                color={checkedInToday ? "#22C55E" : "#fff"}
              />
              <Text
                style={[
                  styles.checkInText,
                  { color: checkedInToday ? "#22C55E" : "#fff" },
                ]}
              >
                {checkedInToday ? "Completed Today" : "Complete Today's Task"}
              </Text>
            </Pressable>
          </Pressable>

          {/* Other active challenges */}
          {activeChallenges.length > 1 && (
            <View style={styles.otherChallenges}>
              {activeChallenges.slice(1, 3).map((uc) => {
                const ch = getChallengeById(uc.challengeId);
                if (!ch) return null;
                return (
                  <ChallengeCard
                    key={uc.id}
                    challenge={ch}
                    userChallenge={uc}
                    progress={getChallengeProgress(uc.id)}
                    onPress={() => router.push(`/challenge/${uc.id}`)}
                    compact
                  />
                );
              })}
            </View>
          )}
        </View>
      ) : (
        <Pressable
          onPress={() => router.push("/(tabs)/challenges")}
          style={[
            styles.emptyActive,
            { backgroundColor: colors.card, borderColor: colors.primary + "40" },
          ]}
        >
          <Feather name="plus-circle" size={32} color={colors.primary} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            No active challenges
          </Text>
          <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
            Browse challenges and start your fitness journey today.
          </Text>
          <View style={[styles.browseCTA, { backgroundColor: colors.primary }]}>
            <Text style={styles.browseCTAText}>Browse Challenges</Text>
          </View>
        </Pressable>
      )}

      {/* Motivation */}
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        Today's Motivation
      </Text>
      <MotivationCard
        streak={currentStreak}
        totalCheckIns={totalCheckIns}
        activeChallengesCount={activeChallenges.length}
        completedChallengesCount={completedChallengesCount}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 16 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  greeting: { fontSize: 13, fontFamily: "Inter_400Regular" },
  appTitle: { fontSize: 24, fontFamily: "Inter_700Bold", marginTop: 2 },
  headerBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  statsRow: {
    flexDirection: "row",
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 16,
  },
  statItem: { flex: 1, alignItems: "center" },
  statDivider: { width: 1, marginVertical: 4 },
  statNum: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_500Medium", marginTop: 2 },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    marginTop: 4,
  },
  activeCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  activeCardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  activeCardInfo: { flex: 1, gap: 6 },
  catBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  catText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  activeTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    lineHeight: 24,
  },
  activeSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  ringPercent: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  checkInBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  checkInText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  otherChallenges: { marginTop: 10, gap: 0 },
  emptyActive: {
    borderRadius: 20,
    borderWidth: 1,
    borderStyle: "dashed",
    padding: 28,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  emptySub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  browseCTA: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 4,
  },
  browseCTAText: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
});
