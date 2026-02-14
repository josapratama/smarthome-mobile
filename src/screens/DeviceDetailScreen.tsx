import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Alert,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute, useNavigation } from "@react-navigation/native";
import { api } from "@/services/api";
import { Device, DeviceState } from "@/types";
import { Button } from "@/components/Button";

export const DeviceDetailScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { deviceId } = route.params as { deviceId: number };

  const { data: device, isLoading } = useQuery({
    queryKey: ["device", deviceId],
    queryFn: async () => {
      const response = await api.getDevice(deviceId);
      return response.data as Device;
    },
  });

  const { data: deviceState } = useQuery({
    queryKey: ["deviceState", deviceId],
    queryFn: async () => {
      const response = await api.getDeviceState(deviceId);
      return response.data as DeviceState;
    },
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  const commandMutation = useMutation({
    mutationFn: ({ command, params }: { command: string; params?: any }) =>
      api.sendCommand(deviceId, command, params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deviceState", deviceId] });
      Alert.alert("Success", "Command sent successfully");
    },
    onError: (error: any) => {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to send command",
      );
    },
  });

  const handleToggle = () => {
    const currentState = deviceState?.state?.power || false;
    commandMutation.mutate({
      command: "SET_POWER",
      params: { power: !currentState },
    });
  };

  const getStatusColor = () => {
    switch (device?.status) {
      case "ONLINE":
        return styles.statusOnline;
      case "OFFLINE":
        return styles.statusOffline;
      case "ERROR":
        return styles.statusError;
      default:
        return styles.statusOffline;
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Device not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.deviceName}>{device.name}</Text>
        <View style={styles.headerInfo}>
          <Text style={styles.deviceType}>{device.deviceType}</Text>
          <Text style={[styles.statusText, getStatusColor()]}>
            {device.status}
          </Text>
        </View>
      </View>

      {/* Device State */}
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Current State</Text>

        {deviceState?.state && (
          <View style={styles.card}>
            {Object.entries(deviceState.state).map(([key, value], index) => (
              <View
                key={key}
                style={[
                  styles.stateRow,
                  index < Object.entries(deviceState.state).length - 1 &&
                    styles.stateRowBorder,
                ]}
              >
                <Text style={styles.stateKey}>
                  {key
                    .replace(/_/g, " ")
                    .replace(/\b\w/g, (l) => l.toUpperCase())}
                </Text>
                <Text style={styles.stateValue}>
                  {typeof value === "boolean"
                    ? value
                      ? "On"
                      : "Off"
                    : String(value)}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Controls */}
        {device.status === "ONLINE" && (
          <View style={styles.controlsSection}>
            <Text style={styles.sectionTitle}>Controls</Text>

            {device.deviceType === "LIGHT" || device.deviceType === "SWITCH" ? (
              <Button
                title={deviceState?.state?.power ? "Turn Off" : "Turn On"}
                onPress={handleToggle}
                loading={commandMutation.isPending}
                variant={deviceState?.state?.power ? "secondary" : "primary"}
              />
            ) : (
              <Text style={styles.noControlsText}>
                No controls available for this device type
              </Text>
            )}
          </View>
        )}

        {/* Device Info */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Device Information</Text>
          <View style={styles.card}>
            <View style={[styles.infoRow, styles.infoRowBorder]}>
              <Text style={styles.infoLabel}>Device ID</Text>
              <Text style={styles.infoValue}>{device.id}</Text>
            </View>
            <View style={[styles.infoRow, styles.infoRowBorder]}>
              <Text style={styles.infoLabel}>Type</Text>
              <Text style={styles.infoValue}>{device.deviceType}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Last Seen</Text>
              <Text style={styles.infoValue}>
                {new Date(device.lastSeenAt).toLocaleString()}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  centerContainer: {
    flex: 1,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    color: "#6b7280",
  },
  header: {
    backgroundColor: "#ffffff",
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  deviceName: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 8,
  },
  headerInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  deviceType: {
    fontSize: 14,
    color: "#6b7280",
    marginRight: 12,
  },
  statusText: {
    fontSize: 14,
    fontWeight: "600",
  },
  statusOnline: {
    color: "#059669",
  },
  statusOffline: {
    color: "#6b7280",
  },
  statusError: {
    color: "#dc2626",
  },
  content: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  stateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  stateRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  stateKey: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
  },
  stateValue: {
    fontSize: 14,
    color: "#111827",
  },
  controlsSection: {
    marginTop: 8,
  },
  noControlsText: {
    fontSize: 14,
    color: "#6b7280",
  },
  infoSection: {
    marginTop: 24,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  infoRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
  },
  infoValue: {
    fontSize: 14,
    color: "#111827",
  },
});
