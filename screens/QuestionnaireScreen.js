import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';

const API = 'http://YOUR_SERVER_IP:8000';

const QUESTIONS = [
  { key: 'self_esteem', label: 'I feel good about myself overall.', group: 'Self-Esteem' },
  { key: 'ai_attitude', label: 'I trust AI systems to understand me.', group: 'AI Attitude' },
  { key: 'self_reflection_need', label: 'I enjoy thinking deeply about my feelings.', group: 'Self-Reflection' },
  { key: 'perceived_stress', label: 'I feel overwhelmed by my responsibilities.', group: 'Perceived Stress' },
];

export default function QuestionnaireScreen({ route }) {
  const { user_id } = route.params;
  const [answers, setAnswers] = useState({});
  const [stage, setStage] = useState('pre'); // or 'post'

  const setAnswer = (key, val) => setAnswers(prev => ({ ...prev, [key]: val }));

  const handleSubmit = async () => {
    if (Object.keys(answers).length < QUESTIONS.length) return Alert.alert('Please answer all questions.');
    try {
      await fetch(`${API}/mood/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id, ...answers, stage }),
      });
      Alert.alert('Submitted!', 'Thank you for completing the questionnaire.');
    } catch (e) {
      Alert.alert('Error', 'Could not submit. Check your connection.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Research Questionnaire</Text>
      <Text style={styles.sub}>Rate each statement from 1 (Strongly Disagree) to 5 (Strongly Agree)</Text>

      {QUESTIONS.map((q) => (
        <View key={q.key} style={styles.qBlock}>
          <Text style={styles.qLabel}>{q.label}</Text>
          <View style={styles.options}>
            {[1,2,3,4,5].map(n => (
              <TouchableOpacity key={n} style={[styles.optBtn, answers[q.key] === n && styles.selected]} onPress={() => setAnswer(q.key, n)}>
                <Text style={[styles.optText, answers[q.key] === n && { color: '#fff' }]}>{n}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.btn} onPress={handleSubmit}>
        <Text style={styles.btnText}>Submit Questionnaire</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#f5f5ff' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#4f46e5', marginBottom: 8 },
  sub: { fontSize: 13, color: '#777', marginBottom: 20 },
  qBlock: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 14, elevation: 1 },
  qLabel: { fontSize: 14, color: '#333', marginBottom: 10 },
  options: { flexDirection: 'row', justifyContent: 'space-between' },
  optBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: '#4f46e5', justifyContent: 'center', alignItems: 'center' },
  selected: { backgroundColor: '#4f46e5' },
  optText: { color: '#4f46e5', fontWeight: '600' },
  btn: { backgroundColor: '#4f46e5', borderRadius: 8, padding: 14, alignItems: 'center', marginTop: 8 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
