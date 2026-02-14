import React from "react";
import { View, Text, StyleSheet, Button, Alert } from "react-native";

const App = () => {
  const handlePress = () => {
    Alert.alert("Success", "Button pressed!");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Smart Home Mobile</Text>
      <Text style={styles.subtitle}>App is working! 🎉</Text>
      <View style={styles.buttonContainer}>
        <Button title="Test Button" onPress={handlePress} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: "#6b7280",
    marginBottom: 24,
  },
  buttonContainer: {
    marginTop: 16,
  },
});

export default App;
