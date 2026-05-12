// app/MoodLog.tsx
import { Slider } from "@miblanchard/react-native-slider";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

type Params = { user_id?: string };

const API_BASE = "http://192.168.8.179:8000"; // your backend IP

type MoodLogResponse = {
  sentiment: number; // backend will return this
};

export default function MoodLog() {
  const { user_id } = useLocalSearchParams<Params>();
  const uid = (user_id || "User").toString();
  const router = useRouter();

  const [mood, setMood] = useState<number>(5);
  const [stress, setStress] = useState<number>(5);
  const [diary, setDiary] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!uid) {
      Alert.alert("Missing user id", "Go back and log in again.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${API_BASE}/mood/log`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: uid,
          mood_score: mood,
          stress_score: stress,
          diary_text: diary || null,
        }),
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Server error: ${res.status} ${txt}`);
      }

      const data = (await res.json()) as MoodLogResponse;

      const label = data.sentiment >= 0 ? "Positive 😊" : "Negative 😔";

      Alert.alert("Logged!", `Sentiment detected: ${label}`, [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert(
        "Error",
        e.message || "Could not connect to server. Check API_BASE.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.select({ ios: "padding", android: undefined })}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>How are you today, {uid}?</Text>

        <Text style={styles.label}>Mood: {mood}/10</Text>
        <Slider
          minimumValue={1}
          maximumValue={10}
          step={1}
          value={[mood]}
          onValueChange={(val) => setMood(val[0])}
          minimumTrackTintColor="#4f46e5"
        />
        <View style={styles.scaleRow}>
          <Text style={styles.scaleText}>Very low</Text>
          <Text style={styles.scaleText}>Very high</Text>
        </View>

        <Text style={styles.label}>Stress: {stress}/10</Text>
        <Slider
          minimumValue={1}
          maximumValue={10}
          step={1}
          value={[stress]}
          onValueChange={(val) => setStress(val[0])}
          minimumTrackTintColor="#ef4444"
        />
        <View style={styles.scaleRow}>
          <Text style={styles.scaleText}>Relaxed</Text>
          <Text style={styles.scaleText}>Overwhelmed</Text>
        </View>

        <Text style={styles.label}>Write about your day (optional)</Text>
        <TextInput
          style={styles.textArea}
          multiline
          placeholder="How did your day go? What triggered your feelings?"
          value={diary}
          onChangeText={setDiary}
        />

        <TouchableOpacity
          style={[styles.btn, loading && { opacity: 0.6 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.btnText}>
            {loading ? "Saving..." : "Save Check-in"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#f5f5ff", flexGrow: 1 },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#4f46e5",
    marginBottom: 20,
  },
  label: { fontSize: 14, color: "#333", marginBottom: 4, marginTop: 12 },
  textArea: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    height: 120,
    textAlignVertical: "top",
    backgroundColor: "#fff",
    marginTop: 8,
  },
  scaleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  scaleText: { fontSize: 11, color: "#6b7280" },
  btn: {
    backgroundColor: "#4f46e5",
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
    marginTop: 24,
  },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
