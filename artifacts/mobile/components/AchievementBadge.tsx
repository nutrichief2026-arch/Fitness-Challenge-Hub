import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Achievement } from "@/data/achievements";
import { useColors } from "@/hooks/useColors";

interface AchievementBadgeProps {
  achievement: Achievement;
  unlocked: boolean;
  unlockedAt?: string;
}

export function AchievementBadge({
  achievement,
  unlocked,
  unlockedAt,
}: AchievementBadgeProps) {
  const colors = useColors();

  const formattedDate = unlockedAt
    ? new Date(unlockedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: unlocked ? achievement.color + "40" : colors.border,
          opacity: unlocked ? 1 : 0.45,
        },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: unlocked
              ? achievement.color + "20"
              : colors.secondary,
          },
        ]}
      >
        <Feather
          name={achievement.icon as keyof typeof Feather.glyphMap}
          size={26}
          color={unlocked ? achievement.color : colors.mutedForeground}
        />
      </View>
      <Text
        style={[styles.title, { color: unlocked ? colors.foreground : colors.mutedForeground }]}
        numberOfLines={2}
      >
        {achievement.title}
      </Text>
      <Text style={[styles.desc, { color: colors.mutedForeground }]} numberOfLines={3}>
        {achievement.description}
      </Text>
      {unlocked && formattedDate && (
        <Text style={[styles.date, { color: achievement.color }]}>
          {formattedDate}
        </Text>
      )}
      {!unlocked && (
        <View style={styles.lockRow}>
          <Feather name="lock" size={10} color={colors.mutedForeground} />
          <Text style={[styles.lockText, { color: colors.mutedForeground }]}>Locked</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
    gap: 6,
    minHeight: 150,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  title: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  desc: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 16,
  },
  date: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    marginTop: 2,
  },
  lockRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  lockText: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
  },
});
