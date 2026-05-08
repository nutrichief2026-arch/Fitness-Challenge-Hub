import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ProgressRing } from "@/components/ProgressRing";
import { useApp } from "@/context/AppContext";
import { DIFFICULTY_COLORS } from "@/data/challenges";
import { useColors } from "@/hooks/useColors";

export default function ChallengeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    userChallenges,
    getChallengeById,
    getChallengeProgress,
    hasCheckedInToday,
    checkInToday,
    abandonChallenge,
  } = useApp();

  const userChallenge = userChallenges.find((u) => u.id === id);
  const challenge = userChallenge ? getChallengeById(userChallenge.challengeId) : null;

  const progress = userChallenge ? getChallengeProgress(userChallenge.id) : 0;
  const checkedInToday = userChallenge ? hasCheckedInToday(userChallenge.id) : false;

  const celebrateAnim = useRef(new Animated.Value(0)).current;
  const [showCelebration, setShowCelebration] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleCheckIn = () => {
    if (!userChallenge || checkedInToday) return;
    checkInToday(userChallenge.id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowCelebration(true);
    celebrateAnim.setValue(0);
    Animated.sequence([
      Animated.spring(celebrateAnim, { toValue: 1, useNativeDriver: true, tension: 60 }),
      Animated.delay(1800),
      Animated.timing(celebrateAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setShowCelebration(false));
  };

  const handleAbandon = () => {
    if (!userChallenge) return;
    abandonChallenge(userChallenge.id);
    router.back();
  };

  if (!challenge || !userChallenge) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Feather name="alert-circle" size={40} color={colors.mutedForeground} />
        <Text style={[styles.notFoundText, { color: colors.foreground }]}>
          Challenge not found
        </Text>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={[styles.backBtnText, { color: colors.primary }]}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const diffColor = DIFFICULTY_COLORS[challenge.difficulty];
  const completedDays = userChallenge.completedDayIndices;
  const started = new Date(userChallenge.startedAt);
  started.setHours(0, 0, 0, 0);

  // Build calendar of days
  const calendarDays = Array.from({ length: challenge.durationDays }, (_, i) => ({
    day: i + 1,
    completed: completedDays.includes(i),
    isCurrent: (() => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const dayDate = new Date(started);
      dayDate.setDate(dayDate.getDate() + i);
      return dayDate.getTime() === today.getTime();
    })(),
  }));

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPad + 8, paddingBottom: bottomPad + 100 },
        ]}
      >
        {/* Back button */}
        <Pressable
          onPress={() => router.back()}
          style={[styles.backRow]}
        >
          <Feather name="arrow-left" size={20} color={colors.foreground} />
          <Text style={[styles.backLabel, { color: colors.mutedForeground }]}>
            Back
          </Text>
        </Pressable>

        {/* Hero */}
        <View
          style={[
            styles.hero,
            {
              backgroundColor: challenge.categoryColor + "15",
              borderColor: challenge.categoryColor + "30",
            },
          ]}
        >
          <View style={styles.heroTop}>
            <View
              style={[
                styles.heroIcon,
                { backgroundColor: challenge.categoryColor + "25" },
              ]}
            >
              <Feather
                name={challenge.icon as keyof typeof Feather.glyphMap}
                size={32}
                color={challenge.categoryColor}
              />
            </View>
            <View style={styles.heroBadges}>
              <View
                style={[styles.badge, { backgroundColor: diffColor + "25" }]}
              >
                <Text style={[styles.badgeText, { color: diffColor }]}>
                  {challenge.difficulty.toUpperCase()}
                </Text>
              </View>
              {userChallenge.completed && (
                <View style={[styles.badge, { backgroundColor: "#22C55E25" }]}>
                  <Feather name="check-circle" size={12} color="#22C55E" />
                  <Text style={[styles.badgeText, { color: "#22C55E" }]}>COMPLETED</Text>
                </View>
              )}
            </View>
          </View>

          <Text style={[styles.heroTitle, { color: colors.foreground }]}>
            {challenge.title}
          </Text>
          <Text style={[styles.heroDesc, { color: colors.mutedForeground }]}>
            {challenge.description}
          </Text>

          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={[styles.heroStatNum, { color: colors.foreground }]}>
                {challenge.durationDays}
              </Text>
              <Text style={[styles.heroStatLabel, { color: colors.mutedForeground }]}>
                Days
              </Text>
            </View>
            <View style={[styles.heroStatDiv, { backgroundColor: challenge.categoryColor + "30" }]} />
            <View style={styles.heroStat}>
              <Text style={[styles.heroStatNum, { color: colors.foreground }]}>
                {completedDays.length}
              </Text>
              <Text style={[styles.heroStatLabel, { color: colors.mutedForeground }]}>
                Done
              </Text>
            </View>
            <View style={[styles.heroStatDiv, { backgroundColor: challenge.categoryColor + "30" }]} />
            <View style={styles.heroStat}>
              <Text style={[styles.heroStatNum, { color: colors.foreground }]}>
                {challenge.durationDays - completedDays.length}
              </Text>
              <Text style={[styles.heroStatLabel, { color: colors.mutedForeground }]}>
                Remaining
              </Text>
            </View>
          </View>
        </View>

        {/* Progress Ring */}
        <View style={styles.ringSection}>
          <ProgressRing
            progress={progress}
            size={140}
            strokeWidth={12}
            color={challenge.categoryColor}
            trackColor={colors.secondary}
          >
            <Text style={[styles.ringPercent, { color: colors.foreground }]}>
              {Math.round(progress * 100)}%
            </Text>
            <Text style={[styles.ringLabel, { color: colors.mutedForeground }]}>
              Complete
            </Text>
          </ProgressRing>
        </View>

        {/* Daily Task */}
        <View
          style={[
            styles.taskCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.taskHeader}>
            <Feather name="target" size={16} color={challenge.categoryColor} />
            <Text style={[styles.taskTitle, { color: colors.foreground }]}>
              Daily Task
            </Text>
          </View>
          <Text style={[styles.taskText, { color: colors.mutedForeground }]}>
            {challenge.dailyTask}
          </Text>
        </View>

        {/* Calendar */}
        <View
          style={[
            styles.calCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.calTitle, { color: colors.foreground }]}>
            Challenge Calendar
          </Text>
          <View style={styles.calGrid}>
            {calendarDays.map((d) => (
              <View
                key={d.day}
                style={[
                  styles.calDay,
                  {
                    backgroundColor: d.completed
                      ? challenge.categoryColor
                      : d.isCurrent
                      ? challenge.categoryColor + "25"
                      : colors.secondary,
                    borderColor: d.isCurrent
                      ? challenge.categoryColor
                      : "transparent",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.calDayNum,
                    {
                      color: d.completed
                        ? "#fff"
                        : d.isCurrent
                        ? challenge.categoryColor
                        : colors.mutedForeground,
                    },
                  ]}
                >
                  {d.day}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Abandon */}
        {!userChallenge.completed && (
          <Pressable onPress={handleAbandon} style={styles.abandonBtn}>
            <Text style={[styles.abandonText, { color: colors.destructive }]}>
              Abandon Challenge
            </Text>
          </Pressable>
        )}
      </ScrollView>

      {/* Check-in button — fixed at bottom */}
      {!userChallenge.completed && (
        <View
          style={[
            styles.bottomBar,
            {
              backgroundColor: colors.background,
              borderTopColor: colors.border,
              paddingBottom: bottomPad + 16,
            },
          ]}
        >
          <Pressable
            onPress={handleCheckIn}
            disabled={checkedInToday}
            style={[
              styles.checkBtn,
              {
                backgroundColor: checkedInToday
                  ? "#22C55E20"
                  : challenge.categoryColor,
                borderColor: checkedInToday
                  ? "#22C55E"
                  : challenge.categoryColor,
              },
            ]}
          >
            <Feather
              name={checkedInToday ? "check-circle" : "zap"}
              size={20}
              color={checkedInToday ? "#22C55E" : "#fff"}
            />
            <Text
              style={[
                styles.checkBtnText,
                { color: checkedInToday ? "#22C55E" : "#fff" },
              ]}
            >
              {checkedInToday ? "Completed Today" : "Complete Today's Task"}
            </Text>
          </Pressable>
        </View>
      )}

      {/* Celebration overlay */}
      {showCelebration && (
        <Animated.View
          style={[
            styles.celebration,
            {
              backgroundColor: challenge.categoryColor + "15",
              opacity: celebrateAnim,
              transform: [
                {
                  scale: celebrateAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  }),
                },
              ],
            },
          ]}
          pointerEvents="none"
        >
          <Feather name="check-circle" size={64} color={challenge.categoryColor} />
          <Text style={[styles.celebTitle, { color: colors.foreground }]}>
            Day Complete!
          </Text>
          <Text style={[styles.celebSub, { color: colors.mutedForeground }]}>
            Keep the streak alive
          </Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 14 },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  notFoundText: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  backBtn: { padding: 12 },
  backBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  backRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
  },
  backLabel: { fontSize: 15, fontFamily: "Inter_500Medium" },
  hero: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  heroBadges: { flexDirection: "row", gap: 6 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  heroTitle: { fontSize: 22, fontFamily: "Inter_700Bold", lineHeight: 28 },
  heroDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  heroStats: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  heroStat: { flex: 1, alignItems: "center" },
  heroStatNum: { fontSize: 22, fontFamily: "Inter_700Bold" },
  heroStatLabel: { fontSize: 11, fontFamily: "Inter_500Medium", marginTop: 2 },
  heroStatDiv: { width: 1, height: 36, marginHorizontal: 8 },
  ringSection: { alignItems: "center", paddingVertical: 8 },
  ringPercent: { fontSize: 24, fontFamily: "Inter_700Bold" },
  ringLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  taskCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  taskHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  taskTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  taskText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  calCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  calTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  calGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  calDay: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  calDayNum: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  abandonBtn: {
    alignItems: "center",
    paddingVertical: 14,
    marginTop: 4,
  },
  abandonText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  checkBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  checkBtnText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  celebration: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    borderRadius: 0,
  },
  celebTitle: { fontSize: 26, fontFamily: "Inter_700Bold" },
  celebSub: { fontSize: 15, fontFamily: "Inter_400Regular" },
});
