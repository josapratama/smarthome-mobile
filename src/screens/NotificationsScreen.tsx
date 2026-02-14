import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  ViewStyle,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useThemeStore } from "@/store/themeStore";
import { Card } from "@/components/Card";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "warning" | "error" | "success";
  read: boolean;
  createdAt: string;
}

// Mock data - replace with actual API call
const mockNotifications: Notification[] = [
  {
    id: "1",
    title: "Device Offline",
    message: "Living Room Light is offline",
    type: "warning",
    read: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Automation Triggered",
    message: "Good Morning scene executed successfully",
    type: "success",
    read: true,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
];

export const NotificationsScreen = () => {
  const { isDark } = useThemeStore();
  const [notifications] = React.useState<Notification[]>(mockNotifications);
  const [isLoading] = React.useState(false);

  const getIconName = (type: string): string => {
    switch (type) {
      case "info":
        return "information";
      case "warning":
        return "alert";
      case "error":
        return "alert-circle";
      case "success":
        return "check-circle";
      default:
        return "bell";
    }
  };

  const getIconColor = (type: string): string => {
    switch (type) {
      case "info":
        return "#3b82f6";
      case "warning":
        return "#f59e0b";
      case "error":
        return "#ef4444";
      case "success":
        return "#10b981";
      default:
        return "#6b7280";
    }
  };

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const renderNotification = ({ item }: { item: Notification }) => {
    const unreadStyle: ViewStyle = !item.read
      ? isDark
        ? { backgroundColor: "#1e3a5f" }
        : { backgroundColor: "#eff6ff" }
      : {};

    return (
      <TouchableOpacity activeOpacity={0.7}>
        <Card style={{ ...styles.notificationCard, ...unreadStyle }}>
          <View style={styles.notificationContent}>
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: isDark ? "#1f2937" : "#f9fafb" },
              ]}
            >
              <Icon
                name={getIconName(item.type)}
                size={24}
                color={getIconColor(item.type)}
              />
            </View>
            <View style={styles.notificationText}>
              <View style={styles.notificationHeader}>
                <Text
                  style={[
                    styles.notificationTitle,
                    { color: isDark ? "#f3f4f6" : "#111827" },
                  ]}
                >
                  {item.title}
                </Text>
                {!item.read && <View style={styles.unreadDot} />}
              </View>
              <Text
                style={[
                  styles.notificationMessage,
                  { color: isDark ? "#9ca3af" : "#6b7280" },
                ]}
              >
                {item.message}
              </Text>
              <Text
                style={[
                  styles.notificationTime,
                  { color: isDark ? "#6b7280" : "#9ca3af" },
                ]}
              >
                {formatTime(item.createdAt)}
              </Text>
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View
        style={[
          styles.container,
          styles.centerContent,
          { backgroundColor: isDark ? "#111827" : "#f3f4f6" },
        ]}
      >
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? "#111827" : "#f3f4f6" },
      ]}
    >
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderNotification}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon
              name="bell-outline"
              size={64}
              color={isDark ? "#4b5563" : "#9ca3af"}
            />
            <Text
              style={[
                styles.emptyText,
                { color: isDark ? "#9ca3af" : "#6b7280" },
              ]}
            >
              No notifications yet
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
  },
  list: {
    padding: 16,
  },
  notificationCard: {
    marginBottom: 12,
  },
  notificationContent: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  notificationText: {
    marginLeft: 12,
    flex: 1,
  },
  notificationHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#3b82f6",
    marginLeft: 8,
  },
  notificationMessage: {
    fontSize: 14,
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: 12,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: "center",
  },
});
