import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface StreakDisplayProps {
  streak: number;
  label?: string;
  size?: "sm" | "md" | "lg";
}

export function StreakDisplay({ streak, label = "Day Streak", size = "md" }: StreakDisplayProps) {
  const colors = useColors();

  const iconSize = size === "lg" ? 28 : size === "md" ? 22 : 16;
  const numSize = size === "lg" ? 40 : size === "md" ? 28 : 18;
  const labelSize = size === "lg" ? 13 : size === "md" ? 11 : 10;

  return (
    <View style={styles.container}>
      <Feather name="zap" size={iconSize} color="#FF6B35" />
      <Text
        style={[
          styles.number,
          { color: colors.foreground, fontSize: numSize },
        ]}
      >
        {streak}
      </Text>
      <Text style={[styles.label, { color: colors.mutedForeground, fontSize: labelSize }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 2,
  },
  number: {
    fontFamily: "Inter_700Bold",
    lineHeight: undefined,
  },
  label: {
    fontFamily: "Inter_500Medium",
  },
});
