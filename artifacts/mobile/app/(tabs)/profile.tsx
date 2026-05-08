import { Feather } from "@expo/vector-icons";
import { useAuth, useUser } from "@clerk/expo";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const SETTINGS_KEY = "@dailyfit_settings_v1";

interface AppSettings {
  displayName: string;
  fitnessGoal: "build_strength" | "lose_weight" | "improve_endurance" | "stay_active";
  workoutTime: "morning" | "afternoon" | "evening";
  hapticsEnabled: boolean;
  dailyReminder: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  displayName: "",
  fitnessGoal: "stay_active",
  workoutTime: "morning",
  hapticsEnabled: true,
  dailyReminder: true,
};

const GOAL_OPTIONS: { value: AppSettings["fitnessGoal"]; label: string; icon: string }[] = [
  { value: "build_strength", label: "Build Strength", icon: "trending-up" },
  { value: "lose_weight", label: "Lose Weight", icon: "activity" },
  { value: "improve_endurance", label: "Improve Endurance", icon: "wind" },
  { value: "stay_active", label: "Stay Active", icon: "heart" },
];

const TIME_OPTIONS: { value: AppSettings["workoutTime"]; label: string; icon: string }[] = [
  { value: "morning", label: "Morning", icon: "sunrise" },
  { value: "afternoon", label: "Afternoon", icon: "sun" },
  { value: "evening", label: "Evening", icon: "moon" },
];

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
    resetData,
  } = useApp();

  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [signingOut, setSigningOut] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [showEditName, setShowEditName] = useState(false);
  const [editNameValue, setEditNameValue] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [nameError, setNameError] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const activeChallenges = getActiveChallenges();

  const displayName =
    settings.displayName ||
    user?.fullName ||
    user?.firstName ||
    user?.primaryEmailAddress?.emailAddress?.split("@")[0] ||
    "Fitness Challenger";

  const displayEmail = user?.primaryEmailAddress?.emailAddress ?? "";

  useEffect(() => {
    AsyncStorage.getItem(SETTINGS_KEY).then((raw) => {
      if (raw) {
        try { setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) }); } catch {}
      }
    });
  }, []);

  const saveSetting = async (update: Partial<AppSettings>) => {
    const next = { ...settings, ...update };
    setSettings(next);
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  };

  // ── Sign out ────────────────────────────────────────────────────────────────
  const handleSignOut = () => {
    if (Platform.OS === "web") {
      setShowSignOutConfirm(true);
    } else {
      Alert.alert("Sign Out", "Are you sure you want to sign out?", [
        { text: "Cancel", style: "cancel" },
        { text: "Sign Out", style: "destructive", onPress: doSignOut },
      ]);
    }
  };

  const doSignOut = async () => {
    setShowSignOutConfirm(false);
    setSigningOut(true);
    try {
      await signOut();
    } catch {
      setSigningOut(false);
    }
  };

  // ── Reset progress ───────────────────────────────────────────────────────────
  const handleReset = () => {
    if (Platform.OS === "web") {
      setShowResetConfirm(true);
    } else {
      Alert.alert(
        "Reset All Progress",
        "This permanently deletes all your challenges, streaks, and achievements. This cannot be undone.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Reset", style: "destructive", onPress: doReset },
        ]
      );
    }
  };

  const doReset = async () => {
    setShowResetConfirm(false);
    setResetting(true);
    try {
      await resetData(); // clears both memory AND storage for this user
    } finally {
      setResetting(false);
    }
  };

  // ── Edit name ───────────────────────────────────────────────────────────────
  const openEditName = () => {
    setEditNameValue(settings.displayName || user?.firstName || "");
    setNameError("");
    setShowEditName(true);
  };

  const handleSaveName = async () => {
    const trimmed = editNameValue.trim();
    if (!trimmed) { setNameError("Name cannot be empty"); return; }
    setSavingName(true);
    try {
      await saveSetting({ displayName: trimmed });
      setShowEditName(false);
    } finally {
      setSavingName(false);
    }
  };

  const stats = [
    { label: "Current Streak", value: `${currentStreak}d`, icon: "zap" as const, color: "#FF6B35" },
    { label: "Longest Streak", value: `${longestStreak}d`, icon: "star" as const, color: "#FFD700" },
    { label: "Check-ins", value: `${totalCheckIns}`, icon: "check-circle" as const, color: "#00D9B5" },
    { label: "Completed", value: `${completedChallengesCount}`, icon: "award" as const, color: "#22C55E" },
    { label: "Active", value: `${activeChallenges.length}`, icon: "activity" as const, color: "#A855F7" },
    { label: "Achievements", value: `${unlockedAchievements.length}`, icon: "star" as const, color: "#3B82F6" },
  ];

  // ── Inline confirm helper ────────────────────────────────────────────────────
  const InlineConfirm = ({
    message,
    confirmLabel,
    confirmColor,
    loading,
    onConfirm,
    onCancel,
  }: {
    message: string;
    confirmLabel: string;
    confirmColor: string;
    loading: boolean;
    onConfirm: () => void;
    onCancel: () => void;
  }) => (
    <View style={[styles.confirmBox, { backgroundColor: colors.background, borderColor: confirmColor + "40" }]}>
      <Text style={[styles.confirmText, { color: colors.foreground }]}>{message}</Text>
      <View style={styles.confirmBtns}>
        <Pressable onPress={onCancel} style={[styles.confirmCancel, { borderColor: colors.border }]}>
          <Text style={[styles.confirmCancelText, { color: colors.mutedForeground }]}>Cancel</Text>
        </Pressable>
        <Pressable
          onPress={onConfirm}
          disabled={loading}
          style={[styles.confirmAction, { backgroundColor: confirmColor }]}
        >
          {loading
            ? <ActivityIndicator color="#fff" size="small" />
            : <Text style={styles.confirmActionText}>{confirmLabel}</Text>}
        </Pressable>
      </View>
    </View>
  );

  return (
    <>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={[styles.content, { paddingTop: topPad + 16, paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Avatar + name ── */}
        <View style={styles.profileHeader}>
          {user?.imageUrl ? (
            <Image source={{ uri: user.imageUrl }} style={[styles.avatar, { borderColor: colors.primary + "50" }]} />
          ) : (
            <View style={[styles.avatarFallback, { backgroundColor: colors.primary + "20", borderColor: colors.primary + "40" }]}>
              <Feather name="user" size={40} color={colors.primary} />
            </View>
          )}

          <Pressable onPress={openEditName} style={styles.nameRow}>
            <Text style={[styles.name, { color: colors.foreground }]}>{displayName}</Text>
            <View style={[styles.editBadge, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="edit-2" size={12} color={colors.mutedForeground} />
            </View>
          </Pressable>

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

        {/* ── Stats grid ── */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Your Stats</Text>
          <View style={styles.statsGrid}>
            {stats.map((s) => (
              <View key={s.label} style={[styles.statCard, { backgroundColor: colors.background, borderColor: colors.border }]}>
                <View style={[styles.statIcon, { backgroundColor: s.color + "20" }]}>
                  <Feather name={s.icon} size={16} color={s.color} />
                </View>
                <Text style={[styles.statValue, { color: colors.foreground }]}>{s.value}</Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Settings ── */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Settings</Text>

          {/* Display Name */}
          <Pressable onPress={openEditName} style={[styles.settingRow, { borderColor: colors.border }]}>
            <View style={[styles.settingIcon, { backgroundColor: colors.primary + "20" }]}>
              <Feather name="user" size={16} color={colors.primary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>Display Name</Text>
              <Text style={[styles.settingValue, { color: colors.mutedForeground }]}>{displayName}</Text>
            </View>
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
          </Pressable>

          {/* Fitness Goal */}
          <View style={[styles.settingBlock, { borderColor: colors.border }]}>
            <View style={styles.settingBlockHeader}>
              <View style={[styles.settingIcon, { backgroundColor: "#22C55E20" }]}>
                <Feather name="target" size={16} color="#22C55E" />
              </View>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>Fitness Goal</Text>
            </View>
            <View style={styles.chipRow}>
              {GOAL_OPTIONS.map((g) => {
                const active = settings.fitnessGoal === g.value;
                return (
                  <Pressable
                    key={g.value}
                    onPress={() => saveSetting({ fitnessGoal: g.value })}
                    style={[styles.chip, { backgroundColor: active ? colors.primary : colors.background, borderColor: active ? colors.primary : colors.border }]}
                  >
                    <Feather name={g.icon as any} size={12} color={active ? "#fff" : colors.mutedForeground} />
                    <Text style={[styles.chipText, { color: active ? "#fff" : colors.mutedForeground }]}>{g.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Workout Time */}
          <View style={[styles.settingBlock, { borderColor: colors.border }]}>
            <View style={styles.settingBlockHeader}>
              <View style={[styles.settingIcon, { backgroundColor: "#3B82F620" }]}>
                <Feather name="clock" size={16} color="#3B82F6" />
              </View>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>Preferred Time</Text>
            </View>
            <View style={styles.timeRow}>
              {TIME_OPTIONS.map((t) => {
                const active = settings.workoutTime === t.value;
                return (
                  <Pressable
                    key={t.value}
                    onPress={() => saveSetting({ workoutTime: t.value })}
                    style={[styles.timeBtn, { flex: 1, backgroundColor: active ? "#3B82F6" : colors.background, borderColor: active ? "#3B82F6" : colors.border }]}
                  >
                    <Feather name={t.icon as any} size={14} color={active ? "#fff" : colors.mutedForeground} />
                    <Text style={[styles.chipText, { color: active ? "#fff" : colors.mutedForeground }]}>{t.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Haptics */}
          <View style={[styles.settingRow, { borderColor: colors.border }]}>
            <View style={[styles.settingIcon, { backgroundColor: "#A855F720" }]}>
              <Feather name="smartphone" size={16} color="#A855F7" />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>Haptic Feedback</Text>
              <Text style={[styles.settingValue, { color: colors.mutedForeground }]}>Vibrate on check-in</Text>
            </View>
            <Switch
              value={settings.hapticsEnabled}
              onValueChange={(v) => saveSetting({ hapticsEnabled: v })}
              trackColor={{ false: colors.border, true: colors.primary + "80" }}
              thumbColor={settings.hapticsEnabled ? colors.primary : colors.mutedForeground}
            />
          </View>

          {/* Daily Reminder */}
          <View style={[styles.settingRow, { borderColor: colors.border, borderBottomWidth: 0 }]}>
            <View style={[styles.settingIcon, { backgroundColor: "#FF6B3520" }]}>
              <Feather name="bell" size={16} color="#FF6B35" />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>Daily Reminder</Text>
              <Text style={[styles.settingValue, { color: colors.mutedForeground }]}>Check-in nudge</Text>
            </View>
            <Switch
              value={settings.dailyReminder}
              onValueChange={(v) => saveSetting({ dailyReminder: v })}
              trackColor={{ false: colors.border, true: colors.primary + "80" }}
              thumbColor={settings.dailyReminder ? colors.primary : colors.mutedForeground}
            />
          </View>
        </View>

        {/* ── Account ── */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Account</Text>
          <Text style={[styles.aboutText, { color: colors.mutedForeground }]}>
            DailyFit Challenge v1.0.0 — 100+ challenges, 16 achievements. Your progress is saved
            to your account so it stays private to you.
          </Text>

          {/* Sign out */}
          {showSignOutConfirm ? (
            <InlineConfirm
              message="Sign out of DailyFit?"
              confirmLabel="Sign Out"
              confirmColor={colors.destructive}
              loading={signingOut}
              onConfirm={doSignOut}
              onCancel={() => setShowSignOutConfirm(false)}
            />
          ) : (
            <Pressable
              onPress={handleSignOut}
              disabled={signingOut}
              style={[styles.accountBtn, { borderColor: colors.border }]}
            >
              {signingOut
                ? <ActivityIndicator color={colors.foreground} size="small" />
                : <Feather name="log-out" size={16} color={colors.foreground} />}
              <Text style={[styles.accountBtnText, { color: colors.foreground }]}>
                {signingOut ? "Signing out…" : "Sign Out"}
              </Text>
            </Pressable>
          )}

          {/* Reset progress */}
          {showResetConfirm ? (
            <InlineConfirm
              message="This permanently deletes all your progress. This cannot be undone."
              confirmLabel="Reset"
              confirmColor={colors.destructive}
              loading={resetting}
              onConfirm={doReset}
              onCancel={() => setShowResetConfirm(false)}
            />
          ) : (
            <Pressable
              onPress={handleReset}
              disabled={resetting}
              style={[styles.accountBtn, { borderColor: colors.destructive + "40" }]}
            >
              {resetting
                ? <ActivityIndicator color={colors.destructive} size="small" />
                : <Feather name="trash-2" size={16} color={colors.destructive} />}
              <Text style={[styles.accountBtnText, { color: colors.destructive }]}>
                {resetting ? "Resetting…" : "Reset All Progress"}
              </Text>
            </Pressable>
          )}
        </View>
      </ScrollView>

      {/* ── Edit Name Modal ── */}
      <Modal visible={showEditName} transparent animationType="fade" onRequestClose={() => setShowEditName(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setShowEditName(false)} />
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Edit Display Name</Text>
            <TextInput
              style={[styles.modalInput, {
                backgroundColor: colors.background,
                borderColor: nameError ? colors.destructive : colors.border,
                color: colors.foreground,
              }]}
              value={editNameValue}
              onChangeText={(t) => { setEditNameValue(t); setNameError(""); }}
              placeholder="Your name"
              placeholderTextColor={colors.mutedForeground}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleSaveName}
              maxLength={40}
            />
            {nameError ? <Text style={[styles.inputError, { color: colors.destructive }]}>{nameError}</Text> : null}
            <Text style={[styles.charCount, { color: colors.mutedForeground }]}>{editNameValue.length}/40</Text>
            <View style={styles.modalBtns}>
              <Pressable onPress={() => setShowEditName(false)} style={[styles.modalCancel, { borderColor: colors.border }]}>
                <Text style={[styles.modalCancelText, { color: colors.mutedForeground }]}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleSaveName} disabled={savingName} style={[styles.modalSave, { backgroundColor: colors.primary, opacity: savingName ? 0.7 : 1 }]}>
                {savingName ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.modalSaveText}>Save</Text>}
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 16 },

  profileHeader: { alignItems: "center", gap: 8, paddingVertical: 8 },
  avatar: { width: 88, height: 88, borderRadius: 44, borderWidth: 2 },
  avatarFallback: { width: 88, height: 88, borderRadius: 44, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  name: { fontSize: 22, fontFamily: "Inter_700Bold" },
  editBadge: { padding: 5, borderRadius: 8, borderWidth: 1 },
  email: { fontSize: 13, fontFamily: "Inter_400Regular" },
  levelBadge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  levelText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },

  section: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 12 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },

  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  statCard: { width: "30%", flexGrow: 1, borderRadius: 12, borderWidth: 1, padding: 12, alignItems: "center", gap: 6 },
  statIcon: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  statValue: { fontSize: 15, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },

  settingRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, borderBottomWidth: 1 },
  settingBlock: { paddingVertical: 10, gap: 10, borderBottomWidth: 1 },
  settingBlockHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  settingIcon: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  settingInfo: { flex: 1 },
  settingLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  settingValue: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },

  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingLeft: 44 },
  chip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  timeRow: { flexDirection: "row", gap: 8, paddingLeft: 44 },
  timeBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },

  aboutText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },

  confirmBox: { borderRadius: 12, borderWidth: 1, padding: 14, gap: 12 },
  confirmText: { fontSize: 14, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  confirmBtns: { flexDirection: "row", gap: 10 },
  confirmCancel: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1, alignItems: "center" },
  confirmCancelText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  confirmAction: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center" },
  confirmActionText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },

  accountBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 13, borderRadius: 12, borderWidth: 1 },
  accountBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },

  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "center", alignItems: "center", padding: 24 },
  modalCard: { width: "100%", maxWidth: 400, borderRadius: 20, borderWidth: 1, padding: 24, gap: 14, zIndex: 10 },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  modalInput: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 13, fontSize: 16, fontFamily: "Inter_400Regular" },
  inputError: { fontSize: 12, fontFamily: "Inter_400Regular" },
  charCount: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "right", marginTop: -8 },
  modalBtns: { flexDirection: "row", gap: 10 },
  modalCancel: { flex: 1, paddingVertical: 13, borderRadius: 12, borderWidth: 1, alignItems: "center" },
  modalCancelText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  modalSave: { flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: "center" },
  modalSaveText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
});
