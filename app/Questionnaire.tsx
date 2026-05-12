// app/Questionnaire.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

type Params = {
  user_id?: string;
};

// TODO: set this to your existing backend base URL
const API_BASE = 'http://192.168.8.179:8000';

const likertValues = [1, 2, 3, 4, 5];

export default function Questionnaire() {
  const { user_id } = useLocalSearchParams<Params>();
  const uid = (user_id || '').toString();
  const router = useRouter();

  const [selfEsteem, setSelfEsteem] = useState<number | null>(null);
  const [attitudeAI, setAttitudeAI] = useState<number | null>(null);
  const [selfReflection, setSelfReflection] = useState<number | null>(null);
  const [stress, setStress] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!uid) {
      Alert.alert('Missing user id', 'Go back and log in again.');
      return;
    }
    if (
      selfEsteem == null ||
      attitudeAI == null ||
      selfReflection == null ||
      stress == null
    ) {
      Alert.alert('Incomplete', 'Please answer all four questions.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/questionnaire`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: uid,
          self_esteem: selfEsteem,
          attitude_ai: attitudeAI,
          self_reflection: selfReflection,
          stress,
        }),
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Server error: ${res.status} ${txt}`);
      }

      Alert.alert('Saved', 'Your questionnaire answers were saved.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Could not save questionnaire.');
    } finally {
      setLoading(false);
    }
  };

  const renderScale = (
    label: string,
    value: number | null,
    setValue: (v: number) => void
  ) => (
    <View style={styles.block}>
      <Text style={styles.question}>{label}</Text>
      <View style={styles.row}>
        {likertValues.map((v) => (
          <TouchableOpacity
            key={v}
            style={[styles.option, value === v && styles.optionSelected]}
            onPress={() => setValue(v)}
          >
            <Text
              style={[
                styles.optionText,
                value === v && { color: '#fff' },
              ]}
            >
              {v}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.scaleLabels}>
        <Text style={styles.scaleLabelText}>Strongly disagree</Text>
        <Text style={styles.scaleLabelText}>Strongly agree</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Baseline Questionnaire</Text>
      <Text style={styles.sub}>Participant: {uid}</Text>

      {renderScale('1. I have high self-esteem.', selfEsteem, setSelfEsteem)}
      {renderScale(
        '2. I feel comfortable using AI tools.',
        attitudeAI,
        setAttitudeAI
      )}
      {renderScale(
        '3. I regularly reflect on my thoughts and feelings.',
        selfReflection,
        setSelfReflection
      )}
      {renderScale(
        '4. I feel stressed most of the time.',
        stress,
        setStress
      )}

      <TouchableOpacity
        style={[styles.btn, loading && { opacity: 0.6 }]}
        onPress={submit}
        disabled={loading}
      >
        <Text style={styles.btnText}>{loading ? 'Saving...' : 'Submit'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f9fafb' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 4, color: '#111827' },
  sub: { fontSize: 14, color: '#6b7280', marginBottom: 16 },
  block: { marginBottom: 18 },
  question: { fontSize: 15, marginBottom: 8, color: '#111827' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  option: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  optionSelected: { backgroundColor: '#4f46e5', borderColor: '#4f46e5' },
  optionText: { color: '#111827', fontWeight: '600' },
  scaleLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  scaleLabelText: { fontSize: 11, color: '#6b7280' },
  btn: {
    marginTop: 16,
    backgroundColor: '#4f46e5',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});