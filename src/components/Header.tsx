import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useThemeStore } from "@/store/themeStore";
import { useNavigation } from "@react-navigation/native";

interface HeaderProps {
  title: string;
  showBack?: boolean;
  rightIcon?: string;
  onRightPress?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  showBack = false,
  rightIcon,
  onRightPress,
}) => {
  const { isDark } = useThemeStore();
  const navigation = useNavigation();

  return (
    <>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={isDark ? "#1f2937" : "#ffffff"}
      />
      <View
        style={[
          styles.header,
          {
            backgroundColor: isDark ? "#1f2937" : "#ffffff",
            borderBottomColor: isDark ? "#374151" : "#e5e7eb",
          },
        ]}
      >
        <View style={styles.leftSection}>
          {showBack && (
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.iconButton}
            >
              <Icon
                name="arrow-left"
                size={24}
                color={isDark ? "#f3f4f6" : "#111827"}
              />
            </TouchableOpacity>
          )}
        </View>

        <Text
          style={[styles.title, { color: isDark ? "#f3f4f6" : "#111827" }]}
          numberOfLines={1}
        >
          {title}
        </Text>

        <View style={styles.rightSection}>
          {rightIcon && onRightPress && (
            <TouchableOpacity onPress={onRightPress} style={styles.iconButton}>
              <Icon
                name={rightIcon}
                size={24}
                color={isDark ? "#f3f4f6" : "#111827"}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  leftSection: {
    width: 40,
    alignItems: "flex-start",
  },
  rightSection: {
    width: 40,
    alignItems: "flex-end",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    flex: 1,
    textAlign: "center",
  },
  iconButton: {
    padding: 4,
  },
});
