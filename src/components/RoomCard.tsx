import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useThemeStore } from "@/store/themeStore";
import { Card } from "./Card";

interface RoomCardProps {
  id: string;
  name: string;
  deviceCount: number;
  activeDevices: number;
  icon?: string;
  onPress: () => void;
}

export const RoomCard: React.FC<RoomCardProps> = ({
  name,
  deviceCount,
  activeDevices,
  icon = "home",
  onPress,
}) => {
  const { isDark } = useThemeStore();

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={styles.card}>
        <View style={styles.iconContainer}>
          <Icon
            name={icon}
            size={32}
            color={
              activeDevices > 0 ? "#3b82f6" : isDark ? "#9ca3af" : "#6b7280"
            }
          />
        </View>
        <Text style={[styles.name, { color: isDark ? "#f3f4f6" : "#111827" }]}>
          {name}
        </Text>
        <Text style={[styles.info, { color: isDark ? "#9ca3af" : "#6b7280" }]}>
          {activeDevices}/{deviceCount} active
        </Text>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    minWidth: 120,
    marginRight: 12,
  },
  iconContainer: {
    marginBottom: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  info: {
    fontSize: 12,
  },
});
