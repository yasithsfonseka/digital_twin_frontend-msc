// app/Register.tsx
import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { AuthContext } from './AuthContext';

const API_BASE = 'http://192.168.8.179:8000';

type AuthResponse = {
  user_id: string;
  token: string;
};

export default function Register() {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login } = useContext(AuthContext);

  const handleRegister = async () => {
    const trimmed = userId.trim().toUpperCase();
    if (!trimmed || !password) {
      Alert.alert('Missing', 'Enter a participant code and password.');
      return;
    }
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: trimmed, password }),
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Register failed: ${res.status} ${txt}`);
      }
      const json = (await res.json()) as AuthResponse;
      await login(json.user_id, json.token);
      router.replace({
        pathname: '/HomeScreen' as any,
        params: { user_id: json.user_id },
      });
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Could not register.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Register</Text>

      <Text style={styles.label}>Participant code</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. P01"
        value={userId}
        onChangeText={setUserId}
        autoCapitalize="characters"
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        placeholder="••••••"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        style={[styles.btn, loading && { opacity: 0.7 }]}
        onPress={handleRegister}
        disabled={loading}
      >
        <Text style={styles.btnText}>{loading ? 'Creating...' : 'Register'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#f5f5ff' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#4f46e5', textAlign: 'center', marginBottom: 24 },
  label: { fontSize: 14, color: '#333', marginBottom: 8, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  btn: { marginTop: 24, backgroundColor: '#4f46e5', borderRadius: 8, padding: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});