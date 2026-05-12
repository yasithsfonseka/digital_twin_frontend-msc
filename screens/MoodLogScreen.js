import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { Slider } from '@miblanchard/react-native-slider';

const API = 'http://YOUR_SERVER_IP:8000';

export default function MoodLogScreen({ route }) {
  const { user_id } = route.params;
  const [mood, setMood] = useState(5);
  const [stress, setStress] = useState(5);
  const [diary, setDiary] = useState('');

  const handleSubmit = async () => {
    try {
      const res = await fetch(`${API}/mood/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id, mood_score: mood, stress_score: stress, diary_text: diary }),
      });
      const data = await res.json();
      Alert.alert('Logged!', `Sentiment detected: ${data.sentiment >= 0 ? 'Positive 😊' : 'Negative 😔'}`);
    } catch (e) {
      Alert.alert('Error', 'Could not connect to server.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>How are you today?</Text>

      <Text style={styles.label}>Mood: {mood}/10</Text>
      <Slider
        minimumValue={1}
        maximumValue={10}
        step={1}
        value={[mood]}
        onValueChange={value => setMood(value[0])}
        minimumTrackTintColor="#4f46e5"
      />

      <Text style={styles.label}>Stress: {stress}/10</Text>
      <Slider
        minimumValue={1}
        maximumValue={10}
        step={1}
        value={[stress]}
        onValueChange={value => setStress(value[0])}
        minimumTrackTintColor="#ef4444"
      />

      <Text style={styles.label}>Write about your day (optional)</Text>
      <TextInput style={styles.textArea} multiline placeholder="How did your day go? What triggered your feelings?" value={diary} onChangeText={setDiary} />

      <TouchableOpacity style={styles.btn} onPress={handleSubmit}>
        <Text style={styles.btnText}>Save Check-in</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#f5f5ff' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#4f46e5', marginBottom: 20 },
  label: { fontSize: 14, color: '#333', marginBottom: 4, marginTop: 12 },
  textArea: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, height: 120, textAlignVertical: 'top', backgroundColor: '#fff', marginTop: 8 },
  btn: { backgroundColor: '#4f46e5', borderRadius: 8, padding: 14, alignItems: 'center', marginTop: 24 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
