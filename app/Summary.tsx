// app/Summary.tsx
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

type Params = { user_id?: string };

// Adapt this to your actual backend response shape
type WeeklySummary = {
  user_id: string;
  week_start: string;
  week_end: string;
  total_logs: number;
  avg_mood?: number; // optional, if backend sends it
  avg_stress?: number; // optional
};

const API_BASE = "http://192.168.8.179:8000";

export default function Summary() {
  const { user_id } = useLocalSearchParams<Params>();
  const uid = (user_id || "").toString();

  const [summary, setSummary] = useState<WeeklySummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!uid) {
        Alert.alert("Missing user id", "Go back and log in again.");
        return;
      }
      try {
        const res = await fetch(
          `${API_BASE}/summary/weekly/${encodeURIComponent(uid)}`,
        );
        if (!res.ok) throw new Error(`Server error: ${res.status}`);
        const json = (await res.json()) as WeeklySummary;
        setSummary(json);
      } catch (e: any) {
        Alert.alert("Error", e.message || "Could not load summary.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [uid]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        <Text style={{ marginTop: 8 }}>Loading weekly summary...</Text>
      </View>
    );
  }

  if (!summary) {
    return (
      <View style={styles.center}>
        <Text>No summary available.</Text>
      </View>
    );
  }

  const moodLabel =
    summary.avg_mood != null
      ? summary.avg_mood >= 7
        ? "Generally positive"
        : summary.avg_mood >= 4
          ? "Mixed mood"
          : "Lower mood week"
      : "No mood average";

  const stressLabel =
    summary.avg_stress != null
      ? summary.avg_stress >= 7
        ? "High stress week"
        : summary.avg_stress >= 4
          ? "Moderate stress"
          : "Lower stress week"
      : "No stress average";

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Weekly Summary</Text>
      <Text style={styles.sub}>
        Participant: {summary.user_id} {"\n"}
        Week: {summary.week_start} → {summary.week_end}
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Check-ins</Text>
        <Text style={styles.bigNumber}>{summary.total_logs}</Text>
        <Text style={styles.cardHint}>entries logged this week</Text>
      </View>

      {summary.avg_mood != null && (
        <View style={[styles.card, styles.cardMood]}>
          <Text style={styles.cardTitle}>Average mood</Text>
          <Text style={styles.bigNumber}>{summary.avg_mood.toFixed(1)}/10</Text>
          <Text style={styles.cardHint}>{moodLabel}</Text>
        </View>
      )}

      {summary.avg_stress != null && (
        <View style={[styles.card, styles.cardStress]}>
          <Text style={styles.cardTitle}>Average stress</Text>
          <Text style={styles.bigNumber}>
            {summary.avg_stress.toFixed(1)}/10
          </Text>
          <Text style={styles.cardHint}>{stressLabel}</Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>AI reflection</Text>
        <Text style={styles.cardHint}>
          Try to notice patterns: on days with higher stress, what were you
          doing or thinking? Use tomorrow&apos;s check‑in to test small changes.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  container: { padding: 20, backgroundColor: "#f3f4ff", flexGrow: 1 },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  sub: { fontSize: 13, color: "#6b7280", marginBottom: 16 },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardMood: { borderLeftWidth: 4, borderLeftColor: "#4f46e5" },
  cardStress: { borderLeftWidth: 4, borderLeftColor: "#ef4444" },
  cardTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  bigNumber: { fontSize: 26, fontWeight: "bold", color: "#111827" },
  cardHint: { fontSize: 13, color: "#6b7280", marginTop: 4 },
});
