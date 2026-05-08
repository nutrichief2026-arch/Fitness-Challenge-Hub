import { useAuth } from "@clerk/expo";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ACHIEVEMENTS, Achievement } from "@/data/achievements";
import { CHALLENGES, Challenge } from "@/data/challenges";

export interface UserChallenge {
  id: string;
  challengeId: string;
  startedAt: string;
  completedDayIndices: number[];
  completed: boolean;
  abandoned: boolean;
}

export interface CheckIn {
  userChallengeId: string;
  date: string; // YYYY-MM-DD
}

export interface UnlockedAchievement {
  achievementId: string;
  unlockedAt: string;
}

interface StoredData {
  userChallenges: UserChallenge[];
  checkIns: CheckIn[];
  unlockedAchievements: UnlockedAchievement[];
}

interface AppContextType {
  challenges: Challenge[];
  userChallenges: UserChallenge[];
  checkIns: CheckIn[];
  unlockedAchievements: UnlockedAchievement[];
  currentStreak: number;
  longestStreak: number;
  totalCheckIns: number;
  completedChallengesCount: number;
  joinChallenge: (challengeId: string) => void;
  abandonChallenge: (userChallengeId: string) => void;
  checkInToday: (userChallengeId: string) => void;
  hasCheckedInToday: (userChallengeId: string) => boolean;
  getActiveChallenges: () => UserChallenge[];
  getCompletedChallenges: () => UserChallenge[];
  getChallengeProgress: (userChallengeId: string) => number;
  getChallengeById: (challengeId: string) => Challenge | undefined;
  getUserChallenge: (challengeId: string) => UserChallenge | undefined;
  isUnlocked: (unlockLevel: number) => boolean;
  newAchievements: UnlockedAchievement[];
  clearNewAchievements: () => void;
  isLoaded: boolean;
  resetData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function computeStreak(dates: string[]): { current: number; longest: number } {
  if (dates.length === 0) return { current: 0, longest: 0 };

  const unique = Array.from(new Set(dates)).sort((a, b) => b.localeCompare(a));

  const today = getTodayStr();
  const yesterday = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  })();

  let current = 0;
  if (unique[0] === today || unique[0] === yesterday) {
    let prev = unique[0] === today ? today : yesterday;
    for (const date of unique) {
      if (date === prev) {
        current++;
        const d = new Date(prev);
        d.setDate(d.getDate() - 1);
        prev = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      } else {
        break;
      }
    }
  }

  let longest = 0;
  let run = 1;
  for (let i = 0; i < unique.length - 1; i++) {
    const a = new Date(unique[i]);
    const b = new Date(unique[i + 1]);
    const diff = Math.round((a.getTime() - b.getTime()) / 86400000);
    if (diff === 1) {
      run++;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }
  if (run > longest) longest = run;
  if (unique.length === 1 && longest === 0) longest = 1;

  return { current, longest };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  // Scope all data per signed-in user so switching accounts starts fresh.
  const { userId } = useAuth();
  const storageKey = userId ? `@dailyfit_v1_${userId}` : "@dailyfit_v1_guest";

  const [userChallenges, setUserChallenges] = useState<UserChallenge[]>([]);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [unlockedAchievements, setUnlockedAchievements] = useState<UnlockedAchievement[]>([]);
  const [newAchievements, setNewAchievements] = useState<UnlockedAchievement[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Reload whenever the signed-in user changes (login / logout / account switch).
  useEffect(() => {
    setIsLoaded(false);
    setUserChallenges([]);
    setCheckIns([]);
    setUnlockedAchievements([]);
    setNewAchievements([]);

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (raw) {
          const data: StoredData = JSON.parse(raw);
          setUserChallenges(data.userChallenges || []);
          setCheckIns(data.checkIns || []);
          setUnlockedAchievements(data.unlockedAchievements || []);
        }
      } catch {}
      setIsLoaded(true);
    })();
  }, [storageKey]);

  const save = useCallback(
    async (uc: UserChallenge[], ci: CheckIn[], ua: UnlockedAchievement[]) => {
      try {
        await AsyncStorage.setItem(
          storageKey,
          JSON.stringify({ userChallenges: uc, checkIns: ci, unlockedAchievements: ua })
        );
      } catch {}
    },
    [storageKey]
  );

  // Wipes all progress for the current user — updates memory AND storage.
  const resetData = useCallback(async () => {
    setUserChallenges([]);
    setCheckIns([]);
    setUnlockedAchievements([]);
    setNewAchievements([]);
    try {
      await AsyncStorage.removeItem(storageKey);
    } catch {}
  }, [storageKey]);

  const checkAndUnlockAchievements = useCallback(
    (
      uc: UserChallenge[],
      ci: CheckIn[],
      ua: UnlockedAchievement[]
    ): UnlockedAchievement[] => {
      const allDates = ci.map((c) => c.date);
      const { current: streak } = computeStreak(allDates);
      const total = new Set(allDates).size;
      const completed = uc.filter((u) => u.completed);
      const completedChallengeIds = completed.map((u) => u.challengeId);
      const unlockedIds = new Set(ua.map((u) => u.achievementId));
      const newOnes: UnlockedAchievement[] = [];

      for (const ach of ACHIEVEMENTS) {
        if (unlockedIds.has(ach.id)) continue;
        let earned = false;
        const cond = ach.condition;
        if (cond.type === "total_checkins" && total >= cond.value) earned = true;
        else if (cond.type === "streak" && streak >= cond.value) earned = true;
        else if (cond.type === "completed_challenges" && completed.length >= cond.value) earned = true;
        else if (cond.type === "category_complete") {
          const challenge = CHALLENGES.find(
            (ch) => completedChallengeIds.includes(ch.id) && ch.category === cond.category
          );
          if (challenge) earned = true;
        }
        if (earned) {
          newOnes.push({ achievementId: ach.id, unlockedAt: new Date().toISOString() });
        }
      }
      return newOnes;
    },
    []
  );

  const joinChallenge = useCallback(
    (challengeId: string) => {
      const already = userChallenges.find(
        (u) => u.challengeId === challengeId && !u.abandoned
      );
      if (already) return;
      const id = `${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
      const newUc: UserChallenge = {
        id,
        challengeId,
        startedAt: new Date().toISOString(),
        completedDayIndices: [],
        completed: false,
        abandoned: false,
      };
      const updated = [...userChallenges, newUc];
      setUserChallenges(updated);
      save(updated, checkIns, unlockedAchievements);
    },
    [userChallenges, checkIns, unlockedAchievements, save]
  );

  const abandonChallenge = useCallback(
    (userChallengeId: string) => {
      const updated = userChallenges.map((u) =>
        u.id === userChallengeId ? { ...u, abandoned: true } : u
      );
      setUserChallenges(updated);
      save(updated, checkIns, unlockedAchievements);
    },
    [userChallenges, checkIns, unlockedAchievements, save]
  );

  const checkInToday = useCallback(
    (userChallengeId: string) => {
      const today = getTodayStr();
      const alreadyChecked = checkIns.some(
        (c) => c.userChallengeId === userChallengeId && c.date === today
      );
      if (alreadyChecked) return;

      const newCheckIn: CheckIn = { userChallengeId, date: today };
      const updatedCheckIns = [...checkIns, newCheckIn];

      const updatedUc = userChallenges.map((u) => {
        if (u.id !== userChallengeId) return u;
        const challenge = CHALLENGES.find((c) => c.id === u.challengeId);
        if (!challenge) return u;

        const started = new Date(u.startedAt);
        started.setHours(0, 0, 0, 0);
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        const dayIndex = Math.floor((now.getTime() - started.getTime()) / 86400000);
        const newDayIndices = [...new Set([...u.completedDayIndices, dayIndex])];
        const completed = newDayIndices.length >= challenge.durationDays;
        return { ...u, completedDayIndices: newDayIndices, completed };
      });

      const earned = checkAndUnlockAchievements(updatedUc, updatedCheckIns, unlockedAchievements);
      const updatedAchievements = [...unlockedAchievements, ...earned];

      setCheckIns(updatedCheckIns);
      setUserChallenges(updatedUc);
      setUnlockedAchievements(updatedAchievements);
      if (earned.length > 0) setNewAchievements(earned);
      save(updatedUc, updatedCheckIns, updatedAchievements);
    },
    [checkIns, userChallenges, unlockedAchievements, checkAndUnlockAchievements, save]
  );

  const hasCheckedInToday = useCallback(
    (userChallengeId: string): boolean => {
      const today = getTodayStr();
      return checkIns.some(
        (c) => c.userChallengeId === userChallengeId && c.date === today
      );
    },
    [checkIns]
  );

  const getActiveChallenges = useCallback(
    () => userChallenges.filter((u) => !u.completed && !u.abandoned),
    [userChallenges]
  );

  const getCompletedChallenges = useCallback(
    () => userChallenges.filter((u) => u.completed),
    [userChallenges]
  );

  const getChallengeProgress = useCallback(
    (userChallengeId: string): number => {
      const uc = userChallenges.find((u) => u.id === userChallengeId);
      if (!uc) return 0;
      const challenge = CHALLENGES.find((c) => c.id === uc.challengeId);
      if (!challenge) return 0;
      return Math.min(1, uc.completedDayIndices.length / challenge.durationDays);
    },
    [userChallenges]
  );

  const getChallengeById = useCallback(
    (challengeId: string) => CHALLENGES.find((c) => c.id === challengeId),
    []
  );

  const getUserChallenge = useCallback(
    (challengeId: string) =>
      userChallenges.find((u) => u.challengeId === challengeId && !u.abandoned),
    [userChallenges]
  );

  const completedChallengesCount = useMemo(
    () => userChallenges.filter((u) => u.completed).length,
    [userChallenges]
  );

  const isUnlocked = useCallback(
    (unlockLevel: number) => completedChallengesCount >= unlockLevel,
    [completedChallengesCount]
  );

  const allDates = useMemo(() => checkIns.map((c) => c.date), [checkIns]);
  const { current: currentStreak, longest: longestStreak } = useMemo(
    () => computeStreak(allDates),
    [allDates]
  );
  const totalCheckIns = useMemo(() => new Set(allDates).size, [allDates]);

  const clearNewAchievements = useCallback(() => setNewAchievements([]), []);

  const value: AppContextType = {
    challenges: CHALLENGES,
    userChallenges,
    checkIns,
    unlockedAchievements,
    currentStreak,
    longestStreak,
    totalCheckIns,
    completedChallengesCount,
    joinChallenge,
    abandonChallenge,
    checkInToday,
    hasCheckedInToday,
    getActiveChallenges,
    getCompletedChallenges,
    getChallengeProgress,
    getChallengeById,
    getUserChallenge,
    isUnlocked,
    newAchievements,
    clearNewAchievements,
    isLoaded,
    resetData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
