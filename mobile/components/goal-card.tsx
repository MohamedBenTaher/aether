import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { getGoalIcon, Icons } from "@/components/icons";
import { colors, font, type, radius, shadow } from "@/src/theme/tokens";

export type GoalCardProps = {
  id: string;
  title: string;
  targetDate: string;
  status: string;
  completedTasks: number;
  totalTasks: number;
  /** Icon name from app library (e.g. goals, code, book); empty = default */
  icon?: string;
  /** Show a "due soon" badge when true (e.g. within 3 days) */
  dueSoon?: boolean;
  /** First card in list gets primary (orange-tinted) styling */
  primary?: boolean;
};

function formatDueDate(targetDate: string) {
  if (!targetDate) return "Set date";
  const d = new Date(targetDate + "T12:00:00");
  const now = new Date();
  const sameYear = d.getFullYear() === now.getFullYear();
  return sameYear
    ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function GoalCard({ id, title, targetDate, status, completedTasks, totalTasks, icon, dueSoon, primary = false }: GoalCardProps) {
  const pct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const hasProgress = totalTasks > 0;
  const isPrimary = primary && hasProgress;
  const GoalIcon = getGoalIcon(icon);

  return (
    <Link href={`/goal/${id}`} asChild>
      <Pressable
        style={({ pressed }) => ({
          padding: 20,
          backgroundColor: isPrimary ? colors.accent.warm : "rgba(255,255,255,0.5)",
          borderRadius: radius.card,
          borderCurve: "continuous" as const,
          borderWidth: 1,
          borderColor: isPrimary ? colors.accent.border : "rgba(255,255,255,0.8)",
          ...( isPrimary ? shadow.lifted : shadow.card ),
          opacity: pressed ? 0.97 : 1,
          transform: [{ scale: pressed ? 0.99 : 1 }],
          overflow: "hidden",
        })}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: hasProgress ? 18 : 0 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14, flex: 1, minWidth: 0 }}>
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                backgroundColor: isPrimary ? colors.stone[900] : colors.paper.white,
                borderWidth: isPrimary ? 0 : 1,
                borderColor: colors.stone[100],
                alignItems: "center",
                justifyContent: "center",
                ...(isPrimary ? shadow.lifted : {}),
              }}
            >
              <GoalIcon size={22} color={isPrimary ? colors.paper.white : colors.stone[700]} />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text
                style={[type.bodySmall, { fontFamily: font.bold, color: colors.stone[900], marginBottom: 4, letterSpacing: -0.2 }]}
                numberOfLines={2}
                selectable
              >
                {title}
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Text style={[type.captionSmall, { color: colors.stone[500], fontFamily: font.medium }]} selectable>
                  Due {formatDueDate(targetDate)}
                </Text>
                {dueSoon && (
                  <View
                    style={{
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                      backgroundColor: colors.accent.pill as string,
                      borderRadius: 6,
                    }}
                  >
                    <Text style={[type.captionSmall, { fontFamily: font.semiBold, color: colors.orange[600], fontSize: 10 }]}>
                      Soon
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </View>
          {/* Inline chevron — no container */}
          <Icons.chevronForward size={16} color={isPrimary ? colors.stone[400] : colors.stone[300]} />
        </View>

        {hasProgress && (
          <View style={{ gap: 8 }}>
            {isPrimary && (
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={[type.captionSmall, { fontFamily: font.bold, color: colors.orange[600], letterSpacing: 0.3 }]} selectable>
                  {pct}% COMPLETE
                </Text>
                <Text style={[type.captionSmall, { color: colors.stone[400], fontFamily: font.medium }]} selectable>
                  {completedTasks}/{totalTasks}
                </Text>
              </View>
            )}
            {/* Progress track */}
            <View
              style={{
                height: 4,
                width: "100%",
                backgroundColor: isPrimary ? (colors.accent.pill as string) : colors.stone[100],
                borderRadius: radius.full,
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  height: "100%",
                  width: `${Math.max(0, pct)}%`,
                  backgroundColor: isPrimary ? colors.orange[500] : colors.stone[300],
                  borderRadius: radius.full,
                }}
              />
            </View>
          </View>
        )}
      </Pressable>
    </Link>
  );
}
