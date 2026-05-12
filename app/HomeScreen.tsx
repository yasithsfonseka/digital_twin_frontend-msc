// app/HomeScreen.tsx
import { useRouter } from "expo-router";
import React, { useContext, useEffect, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { AuthContext } from "./AuthContext";

const API_BASE = "http://192.168.8.179:8000";

type StressPrediction = {
  high_stress_prob: number;
  high_stress_flag: number;
};

const cards = [
  { title: "Daily Mood Check-in", icon: "📝", route: "/MoodLog" },
  { title: "Weekly Summary", icon: "📊", route: "/Summary" },
  { title: "Baseline Questionnaire", icon: "📋", route: "/Questionnaire" },
  { title: "Settings", icon: "⚙️", route: "/Settings" },
];

export default function HomeScreen() {
  const { auth } = useContext(AuthContext);
  const uid = auth.userId || "";
  const router = useRouter();

  const [prediction, setPrediction] = useState<StressPrediction | null>(null);
  const [loadingPrediction, setLoadingPrediction] = useState(true);

  useEffect(() => {
    const loadPrediction = async () => {
      if (!uid) {
        setLoadingPrediction(false);
        return;
      }
      try {
        const res = await fetch(`${API_BASE}/prediction/stress`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: uid }),
        });
        if (!res.ok) throw new Error(`Server error: ${res.status}`);
        const json = (await res.json()) as StressPrediction;
        setPrediction(json);
      } catch (e) {
        console.warn("Prediction error", e);
      } finally {
        setLoadingPrediction(false);
      }
    };
    loadPrediction();
  }, [uid]);

  const renderPredictionCard = () => {
    if (loadingPrediction) {
      return (
        <View style={styles.predCard}>
          <ActivityIndicator size="small" />
          <Text style={styles.predHint}>Getting your AI forecast...</Text>
        </View>
      );
    }
    if (!prediction) {
      return (
        <View style={styles.predCard}>
          <Text style={styles.predTitle}>AI Stress Forecast</Text>
          <Text style={styles.predHint}>
            Not enough data yet. Log a few days of moods.
          </Text>
        </View>
      );
    }

    const probPct = Math.round(prediction.high_stress_prob * 100);
    const isHigh = prediction.high_stress_flag === 1;

    return (
      <View
        style={[styles.predCard, isHigh ? styles.predHigh : styles.predLow]}
      >
        <Text style={styles.predTitle}>AI Stress Forecast</Text>
        <Text style={styles.predMain}>
          {isHigh ? "Higher stress risk" : "Lower stress risk"} today
        </Text>
        <Text style={styles.predProb}>
          {probPct}% probability of high stress
        </Text>
        <Text style={styles.predHint}>
          {isHigh
            ? "Plan one small recovery activity (rest, walk, or talk to someone you trust)."
            : "Keep doing what works; notice what keeps stress lower."}
        </Text>
      </View>
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.greeting}>Hello, {uid || "Participant"} 👋</Text>
      <Text style={styles.sub}>What would you like to do today?</Text>

      {renderPredictionCard()}

      {cards.map((c) => (
        <TouchableOpacity
          key={c.title}
          style={styles.card}
          onPress={() => router.push(c.route as any)}
        >
          <Text style={styles.icon}>{c.icon}</Text>
          <Text style={styles.cardTitle}>{c.title}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#f5f5ff", flexGrow: 1 },
  greeting: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  sub: { fontSize: 14, color: "#6b7280", marginBottom: 16 },
  predCard: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  predHigh: { borderLeftWidth: 4, borderLeftColor: "#ef4444" },
  predLow: { borderLeftWidth: 4, borderLeftColor: "#10b981" },
  predTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  predMain: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
    color: "#111827",
  },
  predProb: {
    fontSize: 14,
    fontWeight: "500",
    color: "#4b5563",
    marginBottom: 4,
  },
  predHint: { fontSize: 13, color: "#6b7280" },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  icon: { fontSize: 24, marginRight: 12 },
  cardTitle: { fontSize: 16, fontWeight: "500", color: "#111827" },
});
