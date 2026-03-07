import { Modal, Pressable, Text, View } from "react-native";

import { Icons } from "@/components/icons";
import { colors, font, type, radius, spacing } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/useTheme";

export type DifficultyFeedback = "easy" | "just_right" | "too_difficult";

export type TaskSentimentModalProps = {
  visible: boolean;
  taskTitle: string;
  onSelect: (feedback: DifficultyFeedback) => void;
  onClose: () => void;
};

const options: { value: DifficultyFeedback; label: string }[] = [
  { value: "easy", label: "Easy" },
  { value: "just_right", label: "Just right" },
  { value: "too_difficult", label: "Too difficult" },
];

export function TaskSentimentModal({
  visible,
  taskTitle,
  onSelect,
  onClose,
}: TaskSentimentModalProps) {
  const t = useTheme();
  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.4)",
          justifyContent: "center",
          alignItems: "center",
          padding: spacing.page,
        }}
        onPress={onClose}
      >
        <Pressable
          style={{
            width: "100%",
            maxWidth: 340,
            backgroundColor: t.bgElevated,
            borderRadius: radius.card,
            borderCurve: "continuous",
            padding: spacing.page,
            gap: 16,
            boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
          }}
          onPress={(e) => e.stopPropagation()}
        >
          <Text style={[type.caption, { fontSize: 18, fontFamily: font.bold, color: t.textPrimary }]}>
            How was this task?
          </Text>
          {taskTitle ? (
            <Text
              style={[type.caption, { color: t.textSecondary }]}
              numberOfLines={2}
              selectable
            >
              “{taskTitle}”
            </Text>
          ) : null}
          <View style={{ gap: 10 }}>
            {options.map((opt) => (
              <Pressable
                key={opt.value}
                onPress={() => onSelect(opt.value)}
                style={({ pressed }) => ({
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 14,
                  paddingHorizontal: 16,
                  backgroundColor: t.inputBg,
                  borderRadius: radius.button,
                  borderCurve: "continuous",
                  opacity: pressed ? 0.9 : 1,
                })}
              >
                <Text style={[type.body, { fontFamily: font.medium, color: t.textPrimary }]}>
                  {opt.label}
                </Text>
                <Icons.chevronDown size={18} color={t.iconDefault} />
              </Pressable>
            ))}
          </View>
          <Pressable
            onPress={onClose}
            style={{ paddingVertical: 10, alignItems: "center" }}
          >
            <Text style={[type.bodySmall, { color: t.textSecondary }]}>Cancel</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
