import { View } from "react-native";

import { colors, radius, spacing } from "@/src/theme/tokens";

const SKELETON_COUNT = 4;

export function SubtaskSkeletons() {
  return (
    <View style={{ gap: 24 }}>
      {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
        <View
          key={i}
          style={{
            backgroundColor: colors.paper.white,
            borderRadius: 16,
            borderCurve: "continuous",
            paddingVertical: spacing.card,
            paddingHorizontal: spacing.page,
            borderWidth: 1,
            borderColor: colors.stone[100],
            gap: 12,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
            }}
          >
            <View
              style={{
                width: 26,
                height: 26,
                borderRadius: 8,
                backgroundColor: colors.stone[200],
              }}
            />
            <View style={{ flex: 1, gap: 6 }}>
              <View
                style={{
                  height: 16,
                  borderRadius: 6,
                  backgroundColor: colors.stone[200],
                  width: `${60 + (i % 3) * 15}%`,
                }}
              />
              <View
                style={{
                  height: 12,
                  borderRadius: 4,
                  backgroundColor: colors.stone[100],
                  width: "40%",
                }}
              />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}
