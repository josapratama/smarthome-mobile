import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Switch,
  ActivityIndicator,
} from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useThemeStore } from "@/store/themeStore";
import { automationsApi, Automation } from "@/services/automations";
import { Card } from "@/components/Card";

export const AutomationsScreen = () => {
  const { isDark } = useThemeStore();
  const queryClient = useQueryClient();

  const { data: automations = [], isLoading } = useQuery({
    queryKey: ["automations"],
    queryFn: automationsApi.getAll,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      automationsApi.toggle(id, enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
    },
    onError: () => {
      Alert.alert("Error", "Failed to toggle automation");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: automationsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
    },
  });

  const handleToggle = (automation: Automation) => {
    toggleMutation.mutate({
      id: automation.id,
      enabled: !automation.enabled,
    });
  };

  const handleDelete = (automation: Automation) => {
    Alert.alert(
      "Delete Automation",
      `Are you sure you want to delete "${automation.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteMutation.mutate(automation.id),
        },
      ],
    );
  };

  const getTriggerText = (trigger: any): string => {
    if (!trigger) return "No trigger";
    if (trigger.type === "time") return `At ${trigger.time}`;
    if (trigger.type === "device") return `When device ${trigger.deviceId}`;
    if (trigger.type === "schedule") return `Schedule: ${trigger.schedule}`;
    return "Custom trigger";
  };

  const renderAutomation = ({ item }: { item: Automation }) => (
    <Card style={styles.automationCard}>
      <View style={styles.automationHeader}>
        <View style={styles.automationInfo}>
          <View style={styles.automationTitleRow}>
            <Text
              style={[
                styles.automationName,
                { color: isDark ? "#f3f4f6" : "#111827" },
              ]}
            >
              {item.name}
            </Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: item.enabled ? "#d1fae5" : "#fee2e2" },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  { color: item.enabled ? "#059669" : "#dc2626" },
                ]}
              >
                {item.enabled ? "Active" : "Inactive"}
              </Text>
            </View>
          </View>
          {item.description && (
            <Text
              style={[
                styles.automationDesc,
                { color: isDark ? "#9ca3af" : "#6b7280" },
              ]}
            >
              {item.description}
            </Text>
          )}
          <View style={styles.automationDetails}>
            <View style={styles.detailItem}>
              <Icon
                name="lightning-bolt"
                size={16}
                color={isDark ? "#9ca3af" : "#6b7280"}
              />
              <Text
                style={[
                  styles.detailText,
                  { color: isDark ? "#9ca3af" : "#6b7280" },
                ]}
              >
                {getTriggerText(item.trigger)}
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Icon
                name="play"
                size={16}
                color={isDark ? "#9ca3af" : "#6b7280"}
              />
              <Text
                style={[
                  styles.detailText,
                  { color: isDark ? "#9ca3af" : "#6b7280" },
                ]}
              >
                {item.actions?.length || 0} actions
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.automationActions}>
        <View style={styles.toggleContainer}>
          <Text
            style={[
              styles.toggleLabel,
              { color: isDark ? "#f3f4f6" : "#111827" },
            ]}
          >
            {item.enabled ? "Enabled" : "Disabled"}
          </Text>
          <Switch
            value={item.enabled}
            onValueChange={() => handleToggle(item)}
            trackColor={{ false: "#d1d5db", true: "#93c5fd" }}
            thumbColor={item.enabled ? "#3b82f6" : "#f3f4f6"}
          />
        </View>
        <TouchableOpacity
          onPress={() => handleDelete(item)}
          style={styles.deleteButton}
        >
          <Icon name="delete" size={20} color="#ef4444" />
        </TouchableOpacity>
      </View>
    </Card>
  );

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
        data={automations}
        keyExtractor={(item) => item.id}
        renderItem={renderAutomation}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon
              name="robot-outline"
              size={64}
              color={isDark ? "#4b5563" : "#9ca3af"}
            />
            <Text
              style={[
                styles.emptyText,
                { color: isDark ? "#9ca3af" : "#6b7280" },
              ]}
            >
              No automations yet. Create automations to make your home smarter!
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
  automationCard: {
    marginBottom: 12,
  },
  automationHeader: {
    marginBottom: 16,
  },
  automationInfo: {
    flex: 1,
  },
  automationTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  automationName: {
    fontSize: 18,
    fontWeight: "600",
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  automationDesc: {
    fontSize: 14,
    marginBottom: 8,
  },
  automationDetails: {
    flexDirection: "row",
    gap: 16,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  detailText: {
    fontSize: 12,
  },
  automationActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  toggleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  deleteButton: {
    padding: 8,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: "center",
  },
});
