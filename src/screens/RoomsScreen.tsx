import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useThemeStore } from "@/store/themeStore";
import { roomsApi, Room, CreateRoomDto } from "@/services/rooms";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";

export const RoomsScreen = () => {
  const { isDark } = useThemeStore();
  const queryClient = useQueryClient();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [formData, setFormData] = useState<CreateRoomDto>({
    name: "",
    description: "",
    icon: "home",
  });

  const { data: rooms = [], isLoading } = useQuery({
    queryKey: ["rooms"],
    queryFn: roomsApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: roomsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      setModalVisible(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateRoomDto> }) =>
      roomsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      setModalVisible(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: roomsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });

  const resetForm = () => {
    setFormData({ name: "", description: "", icon: "home" });
    setEditingRoom(null);
  };

  const handleAdd = () => {
    resetForm();
    setModalVisible(true);
  };

  const handleEdit = (room: Room) => {
    setEditingRoom(room);
    setFormData({
      name: room.name,
      description: room.description || "",
      icon: room.icon || "home",
    });
    setModalVisible(true);
  };

  const handleDelete = (room: Room) => {
    Alert.alert(
      "Delete Room",
      `Are you sure you want to delete "${room.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteMutation.mutate(room.id),
        },
      ],
    );
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      Alert.alert("Error", "Room name is required");
      return;
    }

    if (editingRoom) {
      updateMutation.mutate({ id: editingRoom.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const renderRoom = ({ item }: { item: Room }) => (
    <Card style={styles.roomCard}>
      <View style={styles.roomHeader}>
        <View style={styles.roomInfo}>
          <Icon name={item.icon || "home"} size={32} color="#3b82f6" />
          <View style={styles.roomText}>
            <Text
              style={[
                styles.roomName,
                { color: isDark ? "#f3f4f6" : "#111827" },
              ]}
            >
              {item.name}
            </Text>
            {item.description && (
              <Text
                style={[
                  styles.roomDesc,
                  { color: isDark ? "#9ca3af" : "#6b7280" },
                ]}
              >
                {item.description}
              </Text>
            )}
            <Text
              style={[
                styles.deviceCount,
                { color: isDark ? "#9ca3af" : "#6b7280" },
              ]}
            >
              {item._count?.devices || 0} devices
            </Text>
          </View>
        </View>
        <View style={styles.roomActions}>
          <TouchableOpacity
            onPress={() => handleEdit(item)}
            style={styles.actionButton}
          >
            <Icon name="pencil" size={20} color="#3b82f6" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleDelete(item)}
            style={styles.actionButton}
          >
            <Icon name="delete" size={20} color="#ef4444" />
          </TouchableOpacity>
        </View>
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
        data={rooms}
        keyExtractor={(item) => item.id}
        renderItem={renderRoom}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon
              name="home-outline"
              size={64}
              color={isDark ? "#4b5563" : "#9ca3af"}
            />
            <Text
              style={[
                styles.emptyText,
                { color: isDark ? "#9ca3af" : "#6b7280" },
              ]}
            >
              No rooms yet. Create your first room!
            </Text>
          </View>
        }
      />

      <View style={styles.fab}>
        <TouchableOpacity
          onPress={handleAdd}
          style={styles.fabButton}
          activeOpacity={0.8}
        >
          <Icon name="plus" size={28} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: isDark ? "#1f2937" : "#ffffff" },
            ]}
          >
            <Text
              style={[
                styles.modalTitle,
                { color: isDark ? "#f3f4f6" : "#111827" },
              ]}
            >
              {editingRoom ? "Edit Room" : "Create Room"}
            </Text>

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? "#111827" : "#f9fafb",
                  color: isDark ? "#f3f4f6" : "#111827",
                  borderColor: isDark ? "#374151" : "#e5e7eb",
                },
              ]}
              placeholder="Room name"
              placeholderTextColor={isDark ? "#6b7280" : "#9ca3af"}
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
            />

            <TextInput
              style={[
                styles.input,
                styles.textArea,
                {
                  backgroundColor: isDark ? "#111827" : "#f9fafb",
                  color: isDark ? "#f3f4f6" : "#111827",
                  borderColor: isDark ? "#374151" : "#e5e7eb",
                },
              ]}
              placeholder="Description (optional)"
              placeholderTextColor={isDark ? "#6b7280" : "#9ca3af"}
              value={formData.description}
              onChangeText={(text) =>
                setFormData({ ...formData, description: text })
              }
              multiline
              numberOfLines={3}
            />

            <View style={styles.modalActions}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Button
                  title="Cancel"
                  onPress={() => {
                    setModalVisible(false);
                    resetForm();
                  }}
                  variant="outline"
                />
              </View>
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Button
                  title={editingRoom ? "Update" : "Create"}
                  onPress={handleSubmit}
                  loading={createMutation.isPending || updateMutation.isPending}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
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
  roomCard: {
    marginBottom: 12,
  },
  roomHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  roomInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  roomText: {
    marginLeft: 16,
    flex: 1,
  },
  roomName: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 4,
  },
  roomDesc: {
    fontSize: 14,
    marginBottom: 4,
  },
  deviceCount: {
    fontSize: 12,
  },
  roomActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    padding: 8,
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
  fab: {
    position: "absolute",
    right: 16,
    bottom: 16,
  },
  fabButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#3b82f6",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    borderRadius: 12,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  modalActions: {
    flexDirection: "row",
    marginTop: 8,
  },
});
