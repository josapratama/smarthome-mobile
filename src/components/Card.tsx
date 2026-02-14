import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import { useThemeStore } from "@/store/themeStore";

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
}

export const Card: React.FC<CardProps> = ({ children, style }) => {
  const { isDark } = useThemeStore();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isDark ? "#1f2937" : "#ffffff",
          shadowColor: isDark ? "#000000" : "#000000",
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
});
