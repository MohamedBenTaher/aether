import { Modal, Pressable, ScrollView, Text, View } from "react-native";

import { Icons } from "@/components/icons";
import { FOCUS_RECIPES, type FocusRecipeId } from "@/src/theme/focus-recipes";
import { colors, font, type, radius, spacing } from "@/src/theme/tokens";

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
            backgroundColor: colors.paper.white,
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
            <Text style={[type.caption, { fontSize: 18, fontFamily: font.bold, color: colors.ink[900] }]}>
              Select focus style
            </Text>
            <Pressable onPress={onClose} hitSlop={12} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
              <Text style={[type.body, { color: colors.ink[600] }]}>Cancel</Text>
            </Pressable>
          </View>
          {taskTitle ? (
            <Text style={[type.caption, { color: colors.ink[600], marginBottom: 16 }]} numberOfLines={2} selectable>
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
                    backgroundColor: colors.paper[50],
                    borderRadius: radius.card,
                    borderCurve: "continuous",
                    borderWidth: 1,
                    borderColor: colors.paper[200],
                    opacity: pressed ? 0.9 : 1,
                  })}
                >
                  <Icons.focus size={24} color={colors.ink[700]} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={[type.body, { fontFamily: font.semiBold, color: colors.ink[900] }]}>
                      {recipe.label}
                    </Text>
                    <Text style={[type.caption, { fontSize: 13, color: colors.ink[600], marginTop: 2 }]} selectable>
                      {recipe.description}
                    </Text>
                  </View>
                  <Icons.chevronDown size={20} color={colors.ink[600]} />
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
