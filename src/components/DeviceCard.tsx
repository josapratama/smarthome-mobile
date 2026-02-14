import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Device } from "@/services/devices";

interface DeviceCardProps {
  device: Device;
  onPress: () => void;
}

export const DeviceCard: React.FC<DeviceCardProps> = ({ device, onPress }) => {
  const getStatusStyle = () => {
    return device.status ? styles.statusOnline : styles.statusOffline;
  };

  const getStatusTextStyle = () => {
    return device.status ? styles.statusTextOnline : styles.statusTextOffline;
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <Text style={styles.name} numberOfLines={1}>
          {device.deviceName}
        </Text>
        <View style={[styles.statusBadge, getStatusStyle()]}>
          <Text style={[styles.statusText, getStatusTextStyle()]}>
            {device.status ? "online" : "offline"}
          </Text>
        </View>
      </View>
      <Text style={styles.type}>{device.deviceType}</Text>
      {device.lastSeenAt && (
        <Text style={styles.lastSeen}>
          Last seen: {new Date(device.lastSeenAt).toLocaleString()}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 16,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginBottom: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: "600",
    color: "#111827",
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusOnline: {
    backgroundColor: "#d1fae5",
  },
  statusOffline: {
    backgroundColor: "#f3f4f6",
  },
  statusError: {
    backgroundColor: "#fee2e2",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  statusTextOnline: {
    color: "#059669",
  },
  statusTextOffline: {
    color: "#6b7280",
  },
  statusTextError: {
    color: "#dc2626",
  },
  type: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 4,
  },
  lastSeen: {
    fontSize: 12,
    color: "#9ca3af",
  },
  room: {
    fontSize: 14,
    color: "#3b82f6",
    marginBottom: 4,
  },
});
