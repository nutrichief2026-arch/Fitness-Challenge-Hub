import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Challenge, DIFFICULTY_COLORS } from "@/data/challenges";
import { useColors } from "@/hooks/useColors";
import { UserChallenge } from "@/context/AppContext";
import { ProgressRing } from "./ProgressRing";

interface ChallengeCardProps {
  challenge: Challenge;
  userChallenge?: UserChallenge;
  progress?: number;
  locked?: boolean;
  onPress: () => void;
  compact?: boolean;
}

export function ChallengeCard({
  challenge,
  userChallenge,
  progress = 0,
  locked = false,
  onPress,
  compact = false,
}: ChallengeCardProps) {
  const colors = useColors();
  const diffColor = DIFFICULTY_COLORS[challenge.difficulty];
  const isActive = userChallenge && !userChallenge.completed && !userChallenge.abandoned;
  const isCompleted = userChallenge?.completed;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: isActive
            ? challenge.categoryColor + "40"
            : colors.border,
          opacity: locked ? 0.5 : pressed ? 0.85 : 1,
        },
      ]}
    >
      {isCompleted && (
        <View style={[styles.completedBadge, { backgroundColor: "#22C55E20" }]}>
          <Feather name="check-circle" size={12} color="#22C55E" />
          <Text style={[styles.completedText, { color: "#22C55E" }]}>Completed</Text>
        </View>
      )}

      <View style={styles.row}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: challenge.categoryColor + "20" },
          ]}
        >
          {locked ? (
            <Feather name="lock" size={22} color={colors.mutedForeground} />
          ) : (
            <Feather
              name={challenge.icon as keyof typeof Feather.glyphMap}
              size={22}
              color={challenge.categoryColor}
            />
          )}
        </View>

        <View style={styles.content}>
          <Text
            style={[styles.title, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {challenge.title}
          </Text>
          {!compact && (
            <Text
              style={[styles.description, { color: colors.mutedForeground }]}
              numberOfLines={2}
            >
              {challenge.description}
            </Text>
          )}
          <View style={styles.metaRow}>
            <View
              style={[styles.diffBadge, { backgroundColor: diffColor + "20" }]}
            >
              <Text style={[styles.diffText, { color: diffColor }]}>
                {challenge.difficulty.toUpperCase()}
              </Text>
            </View>
            <Text style={[styles.duration, { color: colors.mutedForeground }]}>
              {challenge.durationDays}d
            </Text>
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: challenge.categoryColor + "15" },
              ]}
            >
              <Text
                style={[styles.categoryText, { color: challenge.categoryColor }]}
              >
                {challenge.category}
              </Text>
            </View>
          </View>
        </View>

        {isActive && (
          <ProgressRing
            progress={progress}
            size={52}
            strokeWidth={5}
            color={challenge.categoryColor}
            trackColor={colors.secondary}
          >
            <Text style={[styles.progressText, { color: colors.foreground }]}>
              {Math.round(progress * 100)}%
            </Text>
          </ProgressRing>
        )}
      </View>

      {isActive && (
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: challenge.categoryColor,
                width: `${Math.round(progress * 100)}%`,
              },
            ]}
          />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
    gap: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  description: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  diffBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  diffText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  duration: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  categoryBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    textTransform: "capitalize",
  },
  progressBar: {
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.08)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  progressText: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
  },
  completedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 2,
  },
  completedText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
});
