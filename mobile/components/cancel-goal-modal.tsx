import { useState } from "react";
import { Modal, Pressable, Text, TextInput, View } from "react-native";

import { Icons } from "@/components/icons";
import type { CancelGoalBody, DeletionReason } from "@/src/api/plans";
import { colors, font, type, radius, spacing } from "@/src/theme/tokens";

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
            backgroundColor: colors.paper.white,
            borderRadius: radius.card,
            borderCurve: "continuous",
            padding: spacing.page,
            gap: 16,
            boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
          }}
          onPress={(e) => e.stopPropagation()}
        >
          <Text style={[type.caption, { fontSize: 18, fontFamily: font.bold, color: colors.ink[900] }]}>
            Why are you canceling this goal?
          </Text>
          {goalTitle ? (
            <Text
              style={[type.caption, { color: colors.ink[600] }]}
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
                  backgroundColor: selectedReason === opt.value ? colors.stone[100] : colors.paper[50],
                  borderRadius: radius.button,
                  borderCurve: "continuous",
                  borderWidth: 1,
                  borderColor: selectedReason === opt.value ? colors.stone[300] : "transparent",
                  opacity: pressed ? 0.9 : 1,
                })}
              >
                <Text style={[type.body, { fontFamily: font.medium, color: colors.ink[900] }]}>
                  {opt.label}
                </Text>
                {selectedReason === opt.value ? (
                  <Icons.checkmark size={18} color={colors.stone[700]} />
                ) : null}
              </Pressable>
            ))}
          </View>
          {selectedReason === "other" ? (
            <TextInput
              placeholder="Please specify (required for Other)"
              placeholderTextColor={colors.stone[400]}
              value={otherText}
              onChangeText={setOtherText}
              style={[
                type.body,
                {
                  borderWidth: 1,
                  borderColor: colors.stone[200],
                  borderRadius: radius.button,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  color: colors.stone[900],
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
                backgroundColor: colors.paper[100],
                opacity: pressed ? 0.9 : 1,
              })}
            >
              <Text style={[type.body, { fontFamily: font.medium, color: colors.stone[700] }]}>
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
                backgroundColor: canConfirm ? colors.stone[900] : colors.stone[300],
                opacity: pressed && canConfirm ? 0.9 : 1,
              })}
            >
              <Text style={[type.body, { fontFamily: font.semiBold, color: colors.paper.white }]}>
                Cancel goal
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
