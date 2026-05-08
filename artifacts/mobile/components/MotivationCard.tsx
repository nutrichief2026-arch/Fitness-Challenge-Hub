import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface MotivationCardProps {
  streak: number;
  totalCheckIns: number;
  activeChallengesCount: number;
  completedChallengesCount: number;
}

function getMotivationMessage(
  streak: number,
  totalCheckIns: number,
  activeChallengesCount: number,
  completedChallengesCount: number
): { message: string; sub: string; color: string } {
  if (streak === 0 && totalCheckIns === 0) {
    return {
      message: "Every champion was once a beginner.",
      sub: "Join a challenge and make today count.",
      color: "#FF6B35",
    };
  }
  if (streak === 0 && totalCheckIns > 0) {
    return {
      message: "Time to restart your streak.",
      sub: "You've done it before — you can do it again. Check in today.",
      color: "#EF4444",
    };
  }
  if (streak === 1) {
    return {
      message: "You made a commitment today.",
      sub: "The hardest part is starting. Day 1 is behind you — keep going.",
      color: "#FF6B35",
    };
  }
  if (streak < 7) {
    return {
      message: `${streak} days and building momentum.`,
      sub: `Just ${7 - streak} more days to earn your Week Warrior badge.`,
      color: "#F59E0B",
    };
  }
  if (streak === 7) {
    return {
      message: "One full week. No excuses.",
      sub: "You have the discipline. Keep this momentum going.",
      color: "#FFD700",
    };
  }
  if (streak < 14) {
    return {
      message: `${streak}-day streak. You're on a roll.`,
      sub: "Consistency is your superpower. Don't break the chain.",
      color: "#22C55E",
    };
  }
  if (streak < 30) {
    return {
      message: `${streak} consecutive days. Impressive.`,
      sub: `${30 - streak} days away from a 30-day streak. You're almost there.`,
      color: "#00D9B5",
    };
  }
  if (streak >= 30) {
    return {
      message: `${streak}-day streak. Unstoppable.`,
      sub: "You've built a habit. This is what elite consistency looks like.",
      color: "#FFD700",
    };
  }
  return {
    message: "Keep pushing forward.",
    sub: "Every day you show up, you get stronger.",
    color: "#FF6B35",
  };
}

export function MotivationCard({
  streak,
  totalCheckIns,
  activeChallengesCount,
  completedChallengesCount,
}: MotivationCardProps) {
  const colors = useColors();
  const { message, sub, color } = useMemo(
    () => getMotivationMessage(streak, totalCheckIns, activeChallengesCount, completedChallengesCount),
    [streak, totalCheckIns, activeChallengesCount, completedChallengesCount]
  );

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: color + "12",
          borderColor: color + "30",
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: color + "20" }]}>
        <Feather name="zap" size={18} color={color} />
      </View>
      <View style={styles.text}>
        <Text style={[styles.message, { color: colors.foreground }]}>{message}</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>{sub}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  text: {
    flex: 1,
    gap: 4,
  },
  message: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 20,
  },
  sub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
});
