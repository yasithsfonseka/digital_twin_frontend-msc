// app/index.tsx
import React, { useContext, useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { AuthContext } from "../AuthContext";

const API_BASE = "http://192.168.8.179:8000";

type AuthResponse = {
  user_id: string;
  token: string;
};

export default function Index() {
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);

  const handleLogin = async () => {
    const trimmed = userId.trim().toUpperCase();
    if (!trimmed) {
      Alert.alert("Missing", "Enter your participant code.");
      return;
    }
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: trimmed }), // must be user_id
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Login failed: ${res.status} ${txt}`);
      }
      const json = (await res.json()) as AuthResponse;
      await login(json.user_id, json.token);
      // RootLayout will automatically navigate to HomeScreen after auth state updates
    } catch (e: any) {
      Alert.alert("Error", e.message || "Could not log in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AI Digital Twin</Text>
      <Text style={styles.subtitle}>Login</Text>

      <Text style={styles.label}>Participant code</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. P01"
        value={userId}
        onChangeText={setUserId}
        autoCapitalize="characters"
      />

      <TouchableOpacity
        style={[styles.btn, loading && { opacity: 0.7 }]}
        onPress={handleLogin}
        disabled={loading}
      >
        <Text style={styles.btnText}>
          {loading ? "Logging in..." : "Login"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#f5f5ff",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#4f46e5",
    textAlign: "center",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 18,
    color: "#555",
    textAlign: "center",
    marginBottom: 24,
  },
  label: { fontSize: 14, color: "#333", marginBottom: 8, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  btn: {
    marginTop: 24,
    backgroundColor: "#4f46e5",
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
