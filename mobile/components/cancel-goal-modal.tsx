import { useState } from "react";
import { Modal, Pressable, Text, TextInput, View } from "react-native";

import { Icons } from "@/components/icons";
import type { CancelGoalBody, DeletionReason } from "@/src/api/plans";
import { colors, font, type, radius, spacing } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/useTheme";

const REASON_OPTIONS: { value: DeletionReason; label: string }[] = [
  { value: "change_of_priorities", label: "Change of priorities" },
  { value: "time_wasnt_enough", label: "Time wasn't enough" },
  { value: "goal_was_too_hard", label: "Goal was too hard" },
  { value: "other", label: "Other" },
];

export type CancelGoalModalProps = {
  visible: boolean;
  goalTitle: string;
  onConfirm: (body: CancelGoalBody) => void;
  onClose: () => void;
};

export function CancelGoalModal({
  visible,
  goalTitle,
  onConfirm,
  onClose,
}: CancelGoalModalProps) {
  const t = useTheme();
  const [selectedReason, setSelectedReason] = useState<DeletionReason | null>(null);
  const [otherText, setOtherText] = useState("");

  const handleConfirm = () => {
    if (!selectedReason) return;
    if (selectedReason === "other" && !otherText.trim()) return;
    onConfirm({
      deletion_reason: selectedReason,
      ...(selectedReason === "other" && otherText.trim() ? { deletion_reason_other: otherText.trim() } : {}),
    });
    setSelectedReason(null);
    setOtherText("");
  };

  const canConfirm = selectedReason && (selectedReason !== "other" || otherText.trim().length > 0);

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
            maxWidth: 360,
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
            Why are you canceling this goal?
          </Text>
          {goalTitle ? (
            <Text
              style={[type.caption, { color: t.textSecondary }]}
              numberOfLines={2}
              selectable
            >
              "{goalTitle}"
            </Text>
          ) : null}
          <View style={{ gap: 10 }}>
            {REASON_OPTIONS.map((opt) => (
              <Pressable
                key={opt.value}
                onPress={() => setSelectedReason(opt.value)}
                style={({ pressed }) => ({
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 14,
                  paddingHorizontal: 16,
                  backgroundColor: selectedReason === opt.value ? t.separator : t.inputBg,
                  borderRadius: radius.button,
                  borderCurve: "continuous",
                  borderWidth: 1,
                  borderColor: selectedReason === opt.value ? t.inputBorder : "transparent",
                  opacity: pressed ? 0.9 : 1,
                })}
              >
                <Text style={[type.body, { fontFamily: font.medium, color: t.textPrimary }]}>
                  {opt.label}
                </Text>
                {selectedReason === opt.value ? (
                  <Icons.checkmark size={18} color={t.iconDefault} />
                ) : null}
              </Pressable>
            ))}
          </View>
          {selectedReason === "other" ? (
            <TextInput
              placeholder="Please specify (required for Other)"
              placeholderTextColor={t.inputPlaceholder}
              value={otherText}
              onChangeText={setOtherText}
              style={[
                type.body,
                {
                  borderWidth: 1,
                  borderColor: t.inputBorder,
                  borderRadius: radius.button,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  color: t.textPrimary,
                  minHeight: 44,
                },
              ]}
              multiline
              maxLength={500}
            />
          ) : null}
          <View style={{ flexDirection: "row", gap: 12, marginTop: 8 }}>
            <Pressable
              onPress={onClose}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 12,
                alignItems: "center",
                borderRadius: radius.button,
                backgroundColor: t.inputBg,
                opacity: pressed ? 0.9 : 1,
              })}
            >
              <Text style={[type.body, { fontFamily: font.medium, color: t.textSecondary }]}>
                Keep goal
              </Text>
            </Pressable>
            <Pressable
              onPress={handleConfirm}
              disabled={!canConfirm}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 12,
                alignItems: "center",
                borderRadius: radius.button,
                backgroundColor: canConfirm ? t.textPrimary : t.inputBorder,
                opacity: pressed && canConfirm ? 0.9 : 1,
              })}
            >
              <Text style={[type.body, { fontFamily: font.semiBold, color: t.bgElevated }]}>
                Cancel goal
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
