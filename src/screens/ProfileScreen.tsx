import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  TouchableOpacity,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useThemeStore } from "@/store/themeStore";
import { useAuthStore } from "@/store/authStore";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";

export const ProfileScreen = () => {
  const { isDark } = useThemeStore();
  const { user } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || user?.username || "",
    email: user?.email || "",
  });

  const handleSave = () => {
    // TODO: Implement API call to update profile
    Alert.alert("Success", "Profile updated successfully");
    setIsEditing(false);
  };

  const handleChangePassword = () => {
    Alert.alert("Change Password", "This feature will be implemented soon");
  };

  return (
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: isDark ? "#111827" : "#f3f4f6" },
      ]}
    >
      {/* Profile Header */}
      <Card style={styles.headerCard}>
        <View style={styles.avatarContainer}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: isDark ? "#1f2937" : "#eff6ff" },
            ]}
          >
            <Icon name="account" size={48} color="#3b82f6" />
          </View>
          <Text
            style={[styles.userName, { color: isDark ? "#f3f4f6" : "#111827" }]}
          >
            {user?.name || user?.username}
          </Text>
          <Text
            style={[styles.userRole, { color: isDark ? "#9ca3af" : "#6b7280" }]}
          >
            {user?.role}
          </Text>
        </View>
      </Card>

      {/* Profile Information */}
      <Card style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text
            style={[
              styles.sectionTitle,
              { color: isDark ? "#f3f4f6" : "#111827" },
            ]}
          >
            Profile Information
          </Text>
          <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
            <Icon
              name={isEditing ? "close" : "pencil"}
              size={20}
              color="#3b82f6"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.field}>
          <Text
            style={[styles.label, { color: isDark ? "#9ca3af" : "#6b7280" }]}
          >
            Name
          </Text>
          {isEditing ? (
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? "#111827" : "#f9fafb",
                  color: isDark ? "#f3f4f6" : "#111827",
                  borderColor: isDark ? "#374151" : "#e5e7eb",
                },
              ]}
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
            />
          ) : (
            <Text
              style={[styles.value, { color: isDark ? "#f3f4f6" : "#111827" }]}
            >
              {formData.name}
            </Text>
          )}
        </View>

        <View style={styles.field}>
          <Text
            style={[styles.label, { color: isDark ? "#9ca3af" : "#6b7280" }]}
          >
            Email
          </Text>
          {isEditing ? (
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? "#111827" : "#f9fafb",
                  color: isDark ? "#f3f4f6" : "#111827",
                  borderColor: isDark ? "#374151" : "#e5e7eb",
                },
              ]}
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              keyboardType="email-address"
            />
          ) : (
            <Text
              style={[styles.value, { color: isDark ? "#f3f4f6" : "#111827" }]}
            >
              {formData.email}
            </Text>
          )}
        </View>

        {isEditing && (
          <View style={{ marginTop: 16 }}>
            <Button title="Save Changes" onPress={handleSave} />
          </View>
        )}
      </Card>

      {/* Security */}
      <Card style={styles.section}>
        <Text
          style={[
            styles.sectionTitle,
            { color: isDark ? "#f3f4f6" : "#111827" },
          ]}
        >
          Security
        </Text>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={handleChangePassword}
        >
          <Icon name="lock" size={24} color={isDark ? "#9ca3af" : "#6b7280"} />
          <Text
            style={[styles.menuText, { color: isDark ? "#f3f4f6" : "#111827" }]}
          >
            Change Password
          </Text>
          <Icon
            name="chevron-right"
            size={24}
            color={isDark ? "#6b7280" : "#9ca3af"}
          />
        </TouchableOpacity>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerCard: {
    margin: 16,
    marginBottom: 8,
  },
  avatarContainer: {
    alignItems: "center",
    paddingVertical: 16,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: "600",
    marginBottom: 4,
  },
  userRole: {
    fontSize: 14,
    textTransform: "capitalize",
  },
  section: {
    margin: 16,
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
  },
  value: {
    fontSize: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  menuText: {
    fontSize: 16,
    flex: 1,
  },
});
