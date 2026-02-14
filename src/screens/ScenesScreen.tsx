import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useThemeStore } from "@/store/themeStore";
import { scenesApi, Scene } from "@/services/scenes";
import { Card } from "@/components/Card";

export const ScenesScreen = () => {
  const { isDark } = useThemeStore();
  const queryClient = useQueryClient();

  const { data: scenes = [], isLoading } = useQuery({
    queryKey: ["scenes"],
    queryFn: scenesApi.getAll,
  });

  const executeMutation = useMutation({
    mutationFn: scenesApi.execute,
    onSuccess: () => {
      Alert.alert("Success", "Scene executed successfully");
      queryClient.invalidateQueries({ queryKey: ["devices"] });
    },
    onError: () => {
      Alert.alert("Error", "Failed to execute scene");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: scenesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scenes"] });
    },
  });

  const handleExecute = (scene: Scene) => {
    Alert.alert("Execute Scene", `Execute "${scene.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Execute",
        onPress: () => executeMutation.mutate(scene.id),
      },
    ]);
  };

  const handleDelete = (scene: Scene) => {
    Alert.alert(
      "Delete Scene",
      `Are you sure you want to delete "${scene.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteMutation.mutate(scene.id),
        },
      ],
    );
  };

  const renderScene = ({ item }: { item: Scene }) => (
    <Card style={styles.sceneCard}>
      <View style={styles.sceneHeader}>
        <View style={styles.sceneInfo}>
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: isDark ? "#1f2937" : "#eff6ff" },
            ]}
          >
            <Icon name={item.icon || "lightbulb"} size={32} color="#3b82f6" />
          </View>
          <View style={styles.sceneText}>
            <Text
              style={[
                styles.sceneName,
                { color: isDark ? "#f3f4f6" : "#111827" },
              ]}
            >
              {item.name}
            </Text>
            {item.description && (
              <Text
                style={[
                  styles.sceneDesc,
                  { color: isDark ? "#9ca3af" : "#6b7280" },
                ]}
              >
                {item.description}
              </Text>
            )}
            <Text
              style={[
                styles.actionCount,
                { color: isDark ? "#9ca3af" : "#6b7280" },
              ]}
            >
              {item.actions?.length || 0} actions
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.sceneActions}>
        <TouchableOpacity
          onPress={() => handleExecute(item)}
          style={[styles.actionButton, styles.executeButton]}
          disabled={executeMutation.isPending}
        >
          <Icon name="play" size={20} color="#ffffff" />
          <Text style={styles.actionButtonText}>Execute</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleDelete(item)}
          style={[styles.actionButton, styles.deleteButton]}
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
        data={scenes}
        keyExtractor={(item) => item.id}
        renderItem={renderScene}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon
              name="lightbulb-outline"
              size={64}
              color={isDark ? "#4b5563" : "#9ca3af"}
            />
            <Text
              style={[
                styles.emptyText,
                { color: isDark ? "#9ca3af" : "#6b7280" },
              ]}
            >
              No scenes yet. Create scenes to control multiple devices at once!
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
  sceneCard: {
    marginBottom: 12,
  },
  sceneHeader: {
    marginBottom: 16,
  },
  sceneInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  sceneText: {
    marginLeft: 16,
    flex: 1,
  },
  sceneName: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 4,
  },
  sceneDesc: {
    fontSize: 14,
    marginBottom: 4,
  },
  actionCount: {
    fontSize: 12,
  },
  sceneActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  executeButton: {
    flex: 1,
    backgroundColor: "#3b82f6",
  },
  deleteButton: {
    width: 48,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#ef4444",
  },
  actionButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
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
