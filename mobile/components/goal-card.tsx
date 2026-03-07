import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { Icons } from "@/components/icons";
import { useTheme } from "@/src/theme/useTheme";
import { font, type } from "@/src/theme/tokens";

export type GoalCardProps = {
  id: string;
  title: string;
  targetDate: string;
  status: string;
  completedTasks: number;
  totalTasks: number;
  icon?: string;
  dueSoon?: boolean;
  primary?: boolean;
};

function getDueLabel(targetDate: string): {
  label: string;
  isOverdue: boolean;
} {
  const today = new Date().toISOString().slice(0, 10);
  if (!targetDate) return { label: "Set date", isOverdue: false };
  if (targetDate < today) return { label: "Yesterday", isOverdue: true };
  if (targetDate === today) return { label: "Today", isOverdue: false };
  const d = new Date(targetDate + "T12:00:00");
  const now = new Date();
  const sameYear = d.getFullYear() === now.getFullYear();
  const label = sameYear
    ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
  return { label, isOverdue: false };
}

export function GoalCard({ id, title, targetDate }: GoalCardProps) {
  const t = useTheme();
  const { label: dueLabel, isOverdue } = getDueLabel(targetDate ?? "");

  return (
    <Link href={`/goal/${id}`} asChild>
      <Pressable
        className="flex-row items-center justify-between px-4 py-3 rounded-lg border"
        style={({ pressed }) => ({
          opacity: pressed ? 0.8 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        })}
      >
        {/* Left: empty circular checkbox */}
        <View style={{ marginRight: 12 }}>
          <Icons.checkbox
            size={22}
            color={t.checkboxStroke}
            completed={false}
          />
        </View>

        {/* Center: title + metadata line (date • Tasks) */}
        <View style={{ flex: 1, minWidth: 0, justifyContent: "center" }}>
          <Text
            style={[
              type.body,
              {
                fontFamily: font.semiBold,
                color: t.textPrimary,
                marginBottom: 3,
                fontSize: 16,
              },
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>
          <Text
            style={[
              type.captionSmall,
              {
                color: isOverdue ? t.red : t.accent,
                fontFamily: font.medium,
                fontSize: 12,
              },
            ]}
          >
            {dueLabel} • Tasks
          </Text>
        </View>

        {/* Right: star outline + calendar outline (per reference) */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 16,
            marginLeft: 8,
          }}
        >
          <Icons.starOutline size={18} color={t.iconMuted} />
          <Icons.calendar size={18} color={t.iconMuted} />
        </View>
      </Pressable>
    </Link>
  );
}
