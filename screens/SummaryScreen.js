import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';

const API = 'http://YOUR_SERVER_IP:8000';

export default function SummaryScreen({ route }) {
  const { user_id } = route.params;
  const [summary, setSummary] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [sRes, pRes] = await Promise.all([
          fetch(`${API}/summary/weekly/${user_id}`),
          fetch(`${API}/prediction/stress/${user_id}`),
        ]);
        setSummary(await sRes.json());
        setPrediction(await pRes.json());
      } catch (e) {
        Alert.alert('Error', 'Could not load summary.');
      }
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color="#4f46e5" />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Your Week at a Glance</Text>

      {summary && (
        <View style={styles.card}>
          <Text style={styles.metric}>📅 Days logged: {summary.days_logged}</Text>
          <Text style={styles.metric}>😊 Avg Mood: {summary.avg_mood}/10</Text>
          <Text style={styles.metric}>😰 Avg Stress: {summary.avg_stress}/10</Text>
          <Text style={styles.metric}>✍️ Diary Sentiment: {summary.avg_sentiment >= 0 ? "Positive" : "Negative"}</Text>
        </View>
      )}

      {prediction && (
        <View style={[styles.card, { backgroundColor: prediction.risk === 'High' ? '#fee2e2' : prediction.risk === 'Medium' ? '#fef3c7' : '#d1fae5' }]}>
          <Text style={styles.predTitle}>Tomorrow's Stress Prediction</Text>
          <Text style={styles.risk}>Risk Level: {prediction.risk}</Text>
        </View>
      )}

      <Text style={styles.note}>
        💡 This summary is generated from your logs only. Open "Talk to Twin" to get a personalised reflection.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#f5f5ff' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#4f46e5', marginBottom: 20 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 16, elevation: 2 },
  metric: { fontSize: 15, color: '#333', marginBottom: 6 },
  predTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 8 },
  risk: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  note: { fontSize: 12, color: '#888', textAlign: 'center', marginTop: 8 },
});
