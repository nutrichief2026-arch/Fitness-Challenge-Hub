import { Feather } from "@expo/vector-icons";
import { useAuth, useUser } from "@clerk/expo";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useState } from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const { user } = useUser();
  const {
    currentStreak,
    longestStreak,
    totalCheckIns,
    completedChallengesCount,
    getActiveChallenges,
    unlockedAchievements,
  } = useApp();

  const [signingOut, setSigningOut] = useState(false);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const activeChallenges = getActiveChallenges();

  const displayName =
    user?.fullName ||
    user?.firstName ||
    user?.primaryEmailAddress?.emailAddress?.split("@")[0] ||
    "Fitness Challenger";

  const displayEmail = user?.primaryEmailAddress?.emailAddress ?? "";

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          setSigningOut(true);
          await signOut();
        },
      },
    ]);
  };

  const handleReset = () => {
    Alert.alert(
      "Reset All Data",
      "This will permanently delete all your progress, streaks, and achievements. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.removeItem("@dailyfit_v1");
            Alert.alert("Done", "All data has been reset. Please restart the app.");
          },
        },
      ]
    );
  };

  const stats = [
    { label: "Current Streak", value: `${currentStreak} days`, icon: "zap", color: "#FF6B35" },
    { label: "Longest Streak", value: `${longestStreak} days`, icon: "star", color: "#FFD700" },
    { label: "Total Check-ins", value: `${totalCheckIns}`, icon: "check-circle", color: "#00D9B5" },
    { label: "Challenges Completed", value: `${completedChallengesCount}`, icon: "award", color: "#22C55E" },
    { label: "Active Challenges", value: `${activeChallenges.length}`, icon: "activity", color: "#A855F7" },
    { label: "Achievements", value: `${unlockedAchievements.length}`, icon: "award", color: "#3B82F6" },
  ] as const;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        {user?.imageUrl ? (
          <Image source={{ uri: user.imageUrl }} style={[styles.avatar, { borderColor: colors.primary + "40" }]} />
        ) : (
          <View style={[styles.avatarFallback, { backgroundColor: colors.primary + "20", borderColor: colors.primary + "40" }]}>
            <Feather name="user" size={40} color={colors.primary} />
          </View>
        )}
        <Text style={[styles.name, { color: colors.foreground }]}>{displayName}</Text>
        {displayEmail ? (
          <Text style={[styles.email, { color: colors.mutedForeground }]}>{displayEmail}</Text>
        ) : null}
        <View style={[styles.levelBadge, { backgroundColor: colors.primary + "20" }]}>
          <Feather name="zap" size={12} color={colors.primary} />
          <Text style={[styles.levelText, { color: colors.primary }]}>
            Level {Math.floor(completedChallengesCount / 3) + 1} Athlete
          </Text>
        </View>
      </View>

      {/* Stats */}
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Your Stats</Text>
        {stats.map((s) => (
          <View key={s.label} style={styles.statRow}>
            <View style={[styles.statIcon, { backgroundColor: s.color + "20" }]}>
              <Feather name={s.icon} size={16} color={s.color} />
            </View>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
            <Text style={[styles.statValue, { color: colors.foreground }]}>{s.value}</Text>
          </View>
        ))}
      </View>

      {/* About */}
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>About DailyFit</Text>
        <Text style={[styles.aboutText, { color: colors.mutedForeground }]}>
          DailyFit Challenge helps you build consistency through daily fitness habits. Complete
          challenges, maintain streaks, and unlock achievements as you progress toward a healthier life.
        </Text>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.infoRow}>
          <Feather name="info" size={14} color={colors.mutedForeground} />
          <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
            Version 1.0.0 — 100+ challenges available
          </Text>
        </View>
      </View>

      {/* Sign Out */}
      <Pressable
        onPress={handleSignOut}
        disabled={signingOut}
        style={[styles.signOutBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <Feather name="log-out" size={18} color={colors.foreground} />
        <Text style={[styles.signOutText, { color: colors.foreground }]}>
          {signingOut ? "Signing out..." : "Sign Out"}
        </Text>
      </Pressable>

      {/* Reset data */}
      <Pressable onPress={handleReset} style={[styles.resetBtn, { borderColor: colors.destructive + "50" }]}>
        <Feather name="trash-2" size={16} color={colors.destructive} />
        <Text style={[styles.resetText, { color: colors.destructive }]}>Reset All Progress</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 16 },
  profileHeader: {
    alignItems: "center",
    paddingVertical: 12,
    gap: 8,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
  },
  avatarFallback: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontSize: 22, fontFamily: "Inter_700Bold" },
  email: { fontSize: 13, fontFamily: "Inter_400Regular" },
  levelBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 2,
  },
  levelText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  section: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 4 },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  statLabel: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  statValue: { fontSize: 14, fontFamily: "Inter_700Bold" },
  aboutText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 21 },
  divider: { height: 1 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  infoText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  signOutText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  resetText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
