import { Modal, Pressable, ScrollView, Text, View } from "react-native";

import { Icons } from "@/components/icons";
import { FOCUS_RECIPES, type FocusRecipeId } from "@/src/theme/focus-recipes";
import { colors, font, type, radius, spacing } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/useTheme";

export type FocusStyleSheetProps = {
  visible: boolean;
  taskTitle: string;
  onSelect: (recipeId: FocusRecipeId) => void;
  onClose: () => void;
};

export function FocusStyleSheet({
  visible,
  taskTitle,
  onSelect,
  onClose,
}: FocusStyleSheetProps) {
  const t = useTheme();
  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.4)",
          justifyContent: "flex-end",
        }}
        onPress={onClose}
      >
        <Pressable
          style={{
            backgroundColor: t.bgElevated,
            borderTopLeftRadius: radius.card,
            borderTopRightRadius: radius.card,
            borderCurve: "continuous",
            paddingTop: spacing.page,
            paddingBottom: spacing.page + 34,
            paddingHorizontal: spacing.page,
            maxHeight: "85%",
          }}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <Text style={[type.caption, { fontSize: 18, fontFamily: font.bold, color: t.textPrimary }]}>
              Select focus style
            </Text>
            <Pressable onPress={onClose} hitSlop={12} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
              <Text style={[type.body, { color: t.textSecondary }]}>Cancel</Text>
            </Pressable>
          </View>
          {taskTitle ? (
            <Text style={[type.caption, { color: t.textSecondary, marginBottom: 16 }]} numberOfLines={2} selectable>
              Task: “{taskTitle}”
            </Text>
          ) : null}
          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 360 }}>
            <View style={{ gap: 10 }}>
              {FOCUS_RECIPES.map((recipe) => (
                <Pressable
                  key={recipe.id}
                  onPress={() => onSelect(recipe.id)}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    padding: spacing.card,
                    backgroundColor: t.inputBg,
                    borderRadius: radius.card,
                    borderCurve: "continuous",
                    borderWidth: 1,
                    borderColor: t.cardBorder,
                    opacity: pressed ? 0.9 : 1,
                  })}
                >
                  <Icons.focus size={24} color={t.iconDefault} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={[type.body, { fontFamily: font.semiBold, color: t.textPrimary }]}>
                      {recipe.label}
                    </Text>
                    <Text style={[type.caption, { fontSize: 13, color: t.textSecondary, marginTop: 2 }]} selectable>
                      {recipe.description}
                    </Text>
                  </View>
                  <Icons.chevronDown size={20} color={t.iconDefault} />
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
