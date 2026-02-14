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
import { devicesApi } from "@/services/devices";
import { Button } from "@/components/Button";

export const DeviceDetailScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { deviceId } = route.params as { deviceId: number };

  const { data: device, isLoading } = useQuery({
    queryKey: ["device", deviceId],
    queryFn: () => devicesApi.getById(String(deviceId)),
  });

  const commandMutation = useMutation({
    mutationFn: (control: { action: string; value?: any }) =>
      devicesApi.control(String(deviceId), control),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["device", deviceId] });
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
    commandMutation.mutate({
      action: "toggle",
    });
  };

  const getStatusColor = () => {
    return device?.status ? styles.statusOnline : styles.statusOffline;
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
        <Text style={styles.deviceName}>{device.deviceName}</Text>
        <View style={styles.headerInfo}>
          <Text style={styles.deviceType}>{device.deviceType}</Text>
          <Text style={[styles.statusText, getStatusColor()]}>
            {device.status ? "Online" : "Offline"}
          </Text>
        </View>
      </View>

      {/* Device Info */}
      <View style={styles.content}>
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
            <View style={[styles.infoRow, styles.infoRowBorder]}>
              <Text style={styles.infoLabel}>Home ID</Text>
              <Text style={styles.infoValue}>{device.homeId}</Text>
            </View>
            <View style={[styles.infoRow, styles.infoRowBorder]}>
              <Text style={styles.infoLabel}>Room ID</Text>
              <Text style={styles.infoValue}>{device.roomId || "None"}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Last Seen</Text>
              <Text style={styles.infoValue}>
                {device.lastSeenAt
                  ? new Date(device.lastSeenAt).toLocaleString()
                  : "Never"}
              </Text>
            </View>
          </View>
        </View>

        {/* Controls */}
        {device.status && (
          <View style={styles.controlsSection}>
            <Text style={styles.sectionTitle}>Controls</Text>
            <Button
              title="Toggle Device"
              onPress={handleToggle}
              loading={commandMutation.isPending}
            />
          </View>
        )}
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
