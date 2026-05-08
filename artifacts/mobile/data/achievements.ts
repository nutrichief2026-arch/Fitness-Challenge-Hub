export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  condition: AchievementCondition;
}

export type AchievementCondition =
  | { type: "total_checkins"; value: number }
  | { type: "streak"; value: number }
  | { type: "completed_challenges"; value: number }
  | { type: "category_complete"; category: string };

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "a001",
    title: "First Step",
    description: "Complete your very first daily check-in.",
    icon: "play",
    color: "#22C55E",
    condition: { type: "total_checkins", value: 1 },
  },
  {
    id: "a002",
    title: "On Fire",
    description: "Maintain a 3-day streak.",
    icon: "zap",
    color: "#FF6B35",
    condition: { type: "streak", value: 3 },
  },
  {
    id: "a003",
    title: "Week Warrior",
    description: "Maintain a 7-day streak.",
    icon: "award",
    color: "#F59E0B",
    condition: { type: "streak", value: 7 },
  },
  {
    id: "a004",
    title: "Two Weeks Strong",
    description: "Maintain a 14-day streak.",
    icon: "star",
    color: "#FF6B35",
    condition: { type: "streak", value: 14 },
  },
  {
    id: "a005",
    title: "Month Master",
    description: "Maintain an unstoppable 30-day streak.",
    icon: "award",
    color: "#FFD700",
    condition: { type: "streak", value: 30 },
  },
  {
    id: "a006",
    title: "Challenger",
    description: "Complete your first full challenge.",
    icon: "check-circle",
    color: "#22C55E",
    condition: { type: "completed_challenges", value: 1 },
  },
  {
    id: "a007",
    title: "Triple Crown",
    description: "Complete 3 full challenges.",
    icon: "award",
    color: "#A855F7",
    condition: { type: "completed_challenges", value: 3 },
  },
  {
    id: "a008",
    title: "Ten Completed",
    description: "Complete 10 full challenges.",
    icon: "star",
    color: "#FFD700",
    condition: { type: "completed_challenges", value: 10 },
  },
  {
    id: "a009",
    title: "Hydration Hero",
    description: "Complete a hydration challenge.",
    icon: "droplet",
    color: "#3B82F6",
    condition: { type: "category_complete", category: "hydration" },
  },
  {
    id: "a010",
    title: "Zen Master",
    description: "Complete a meditation challenge.",
    icon: "moon",
    color: "#06B6D4",
    condition: { type: "category_complete", category: "meditation" },
  },
  {
    id: "a011",
    title: "Speed Demon",
    description: "Complete a running challenge.",
    icon: "wind",
    color: "#EF4444",
    condition: { type: "category_complete", category: "running" },
  },
  {
    id: "a012",
    title: "Iron Will",
    description: "Complete an extreme difficulty challenge.",
    icon: "shield",
    color: "#DC2626",
    condition: { type: "completed_challenges", value: 1 },
  },
  {
    id: "a013",
    title: "Dedicated",
    description: "Complete 25 total daily check-ins.",
    icon: "heart",
    color: "#EC4899",
    condition: { type: "total_checkins", value: 25 },
  },
  {
    id: "a014",
    title: "Consistent",
    description: "Complete 50 total daily check-ins.",
    icon: "bar-chart-2",
    color: "#F59E0B",
    condition: { type: "total_checkins", value: 50 },
  },
  {
    id: "a015",
    title: "Century Club",
    description: "Complete 100 total daily check-ins.",
    icon: "star",
    color: "#FFD700",
    condition: { type: "total_checkins", value: 100 },
  },
  {
    id: "a016",
    title: "Starter Pack",
    description: "Complete a beginner challenge.",
    icon: "play",
    color: "#10B981",
    condition: { type: "category_complete", category: "beginner" },
  },
];
