import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useThemeStore } from "@/store/themeStore";
import { useAuthStore } from "@/store/authStore";
import { DeviceCard } from "@/components/DeviceCard";
import { RoomCard } from "@/components/RoomCard";
import { Card } from "@/components/Card";
import { devicesApi } from "@/services/devices";
import { roomsApi } from "@/services/rooms";
import { scenesApi } from "@/services/scenes";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/types";

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Home">;
};

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { isDark } = useThemeStore();
  const { user } = useAuthStore();
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);

  // Fetch devices
  const {
    data: devices = [],
    isLoading: devicesLoading,
    refetch: refetchDevices,
  } = useQuery({
    queryKey: ["devices"],
    queryFn: devicesApi.getAll,
  });

  // Fetch rooms
  const { data: rooms = [], isLoading: roomsLoading } = useQuery({
    queryKey: ["rooms"],
    queryFn: roomsApi.getAll,
  });

  // Fetch scenes
  const { data: scenes = [], isLoading: scenesLoading } = useQuery({
    queryKey: ["scenes"],
    queryFn: scenesApi.getAll,
  });

  const isLoading = devicesLoading || roomsLoading || scenesLoading;

  // Filter devices by selected room
  const filteredDevices = selectedRoom
    ? devices.filter((d) => d.roomId === selectedRoom)
    : devices;

  // Calculate stats
  const onlineDevices = devices.filter((d) => d.status === "online").length;
  const activeDevices = devices.filter(
    (d) => d.status === "online" && d.state?.on,
  ).length;

  const handleDevicePress = (deviceId: string) => {
    navigation.navigate("DeviceDetail", { deviceId });
  };

  const handleRoomPress = (roomId: string) => {
    setSelectedRoom(selectedRoom === roomId ? null : roomId);
  };

  const handleSceneExecute = async (sceneId: string) => {
    try {
      await scenesApi.execute(sceneId);
      refetchDevices();
    } catch (error) {
      console.error("Failed to execute scene:", error);
    }
  };

  const renderHeader = () => (
    <View>
      {/* Welcome Header */}
      <View style={styles.header}>
        <View>
          <Text
            style={[styles.greeting, { color: isDark ? "#9ca3af" : "#6b7280" }]}
          >
            Welcome back,
          </Text>
          <Text
            style={[styles.userName, { color: isDark ? "#f3f4f6" : "#111827" }]}
          >
            {user?.name || user?.username || "User"}
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.iconButton,
            { backgroundColor: isDark ? "#1f2937" : "#ffffff" },
          ]}
          onPress={() => navigation.navigate("Notifications" as any)}
        >
          <Icon
            name="bell-outline"
            size={24}
            color={isDark ? "#f3f4f6" : "#111827"}
          />
        </TouchableOpacity>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <Card style={[styles.statCard, { flex: 1, marginRight: 8 }]}>
          <Icon name="devices" size={24} color="#3b82f6" />
          <Text
            style={[
              styles.statValue,
              { color: isDark ? "#f3f4f6" : "#111827" },
            ]}
          >
            {devices.length}
          </Text>
          <Text
            style={[
              styles.statLabel,
              { color: isDark ? "#9ca3af" : "#6b7280" },
            ]}
          >
            Total Devices
          </Text>
        </Card>
        <Card style={[styles.statCard, { flex: 1, marginLeft: 8 }]}>
          <Icon name="power" size={24} color="#10b981" />
          <Text
            style={[
              styles.statValue,
              { color: isDark ? "#f3f4f6" : "#111827" },
            ]}
          >
            {activeDevices}
          </Text>
          <Text
            style={[
              styles.statLabel,
              { color: isDark ? "#9ca3af" : "#6b7280" },
            ]}
          >
            Active Now
          </Text>
        </Card>
      </View>

      {/* Rooms */}
      {rooms.length > 0 && (
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionTitle,
              { color: isDark ? "#f3f4f6" : "#111827" },
            ]}
          >
            Rooms
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.roomsList}
          >
            <TouchableOpacity
              onPress={() => setSelectedRoom(null)}
              activeOpacity={0.7}
            >
              <Card
                style={[
                  styles.roomCard,
                  selectedRoom === null && styles.roomCardActive,
                ]}
              >
                <Icon
                  name="home"
                  size={24}
                  color={
                    selectedRoom === null
                      ? "#3b82f6"
                      : isDark
                        ? "#9ca3af"
                        : "#6b7280"
                  }
                />
                <Text
                  style={[
                    styles.roomName,
                    { color: isDark ? "#f3f4f6" : "#111827" },
                  ]}
                >
                  All
                </Text>
              </Card>
            </TouchableOpacity>
            {rooms.map((room) => {
              const roomDevices = devices.filter((d) => d.roomId === room.id);
              const activeCount = roomDevices.filter(
                (d) => d.status === "online" && d.state?.on,
              ).length;
              return (
                <RoomCard
                  key={room.id}
                  id={room.id}
                  name={room.name}
                  deviceCount={roomDevices.length}
                  activeDevices={activeCount}
                  icon={room.icon || "home"}
                  onPress={() => handleRoomPress(room.id)}
                />
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Quick Scenes */}
      {scenes.length > 0 && (
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionTitle,
              { color: isDark ? "#f3f4f6" : "#111827" },
            ]}
          >
            Quick Scenes
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scenesList}
          >
            {scenes.slice(0, 5).map((scene) => (
              <TouchableOpacity
                key={scene.id}
                onPress={() => handleSceneExecute(scene.id)}
                activeOpacity={0.7}
              >
                <Card style={styles.sceneCard}>
                  <Icon
                    name={scene.icon || "lightbulb"}
                    size={28}
                    color="#3b82f6"
                  />
                  <Text
                    style={[
                      styles.sceneName,
                      { color: isDark ? "#f3f4f6" : "#111827" },
                    ]}
                  >
                    {scene.name}
                  </Text>
                </Card>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Devices Section Title */}
      <View style={styles.devicesHeader}>
        <Text
          style={[
            styles.sectionTitle,
            { color: isDark ? "#f3f4f6" : "#111827" },
          ]}
        >
          {selectedRoom
            ? rooms.find((r) => r.id === selectedRoom)?.name || "Devices"
            : "All Devices"}
        </Text>
        <Text
          style={[
            styles.deviceCount,
            { color: isDark ? "#9ca3af" : "#6b7280" },
          ]}
        >
          {filteredDevices.length} devices
        </Text>
      </View>
    </View>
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
        data={filteredDevices}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <DeviceCard
            id={item.id}
            name={item.name}
            type={item.type}
            status={item.status}
            state={item.state}
            room={item.room?.name}
            onPress={() => handleDevicePress(item.id)}
          />
        )}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refetchDevices}
            tintColor="#3b82f6"
          />
        }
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
              {selectedRoom ? "No devices in this room" : "No devices found"}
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    paddingTop: 8,
  },
  greeting: {
    fontSize: 14,
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: "bold",
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  statCard: {
    alignItems: "center",
    paddingVertical: 20,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  roomsList: {
    paddingHorizontal: 16,
  },
  roomCard: {
    alignItems: "center",
    minWidth: 100,
    marginRight: 12,
    paddingVertical: 16,
  },
  roomCardActive: {
    borderWidth: 2,
    borderColor: "#3b82f6",
  },
  roomName: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 8,
  },
  scenesList: {
    paddingHorizontal: 16,
  },
  sceneCard: {
    alignItems: "center",
    minWidth: 100,
    marginRight: 12,
    paddingVertical: 16,
  },
  sceneName: {
    fontSize: 14,
    fontWeight: "500",
    marginTop: 8,
    textAlign: "center",
  },
  devicesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  deviceCount: {
    fontSize: 14,
  },
  list: {
    paddingBottom: 16,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
    paddingHorizontal: 16,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: "center",
  },
});
