import React from "react";
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from "react-native";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
}) => {
  const getButtonStyle = (): ViewStyle[] => {
    const baseStyle: ViewStyle[] = [styles.base];

    // Size styles
    if (size === "sm") baseStyle.push(styles.sm);
    else if (size === "lg") baseStyle.push(styles.lg);
    else baseStyle.push(styles.md);

    // Variant styles
    if (variant === "primary") baseStyle.push(styles.primary);
    else if (variant === "secondary") baseStyle.push(styles.secondary);
    else if (variant === "outline") baseStyle.push(styles.outline);
    else if (variant === "ghost") baseStyle.push(styles.ghost);

    // Disabled style
    if (disabled) baseStyle.push(styles.disabled);

    return baseStyle;
  };

  const getTextStyle = (): TextStyle[] => {
    const textStyle: TextStyle[] = [styles.textBase];

    // Size styles
    if (size === "sm") textStyle.push(styles.textSm);
    else if (size === "lg") textStyle.push(styles.textLg);
    else textStyle.push(styles.textMd);

    // Variant text styles
    if (variant === "primary" || variant === "secondary") {
      textStyle.push(styles.textWhite);
    } else if (variant === "outline") {
      textStyle.push(styles.textDark);
    } else if (variant === "ghost") {
      textStyle.push(styles.textPrimary);
    }

    return textStyle;
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator
          color={
            variant === "outline" || variant === "ghost" ? "#3b82f6" : "#ffffff"
          }
        />
      ) : (
        <Text style={getTextStyle()}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  sm: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  md: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  lg: {
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  primary: {
    backgroundColor: "#3b82f6",
  },
  secondary: {
    backgroundColor: "#6b7280",
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  ghost: {
    backgroundColor: "transparent",
  },
  disabled: {
    opacity: 0.5,
  },
  textBase: {
    fontWeight: "600",
  },
  textSm: {
    fontSize: 14,
  },
  textMd: {
    fontSize: 16,
  },
  textLg: {
    fontSize: 18,
  },
  textWhite: {
    color: "#ffffff",
  },
  textDark: {
    color: "#111827",
  },
  textPrimary: {
    color: "#3b82f6",
  },
});
