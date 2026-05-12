import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API = 'http://YOUR_SERVER_IP:8000';

export default function LoginScreen({ navigation }) {
  const [code, setCode] = useState('');

  const handleLogin = async () => {
    if (!code.trim()) return Alert.alert('Enter your participant code (e.g. P01)');
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_code: code.trim().toUpperCase() }),
      });
      const data = await res.json();
      await AsyncStorage.setItem('user_id', data.user_id);
      navigation.replace('Home', { user_id: data.user_id });
    } catch (e) {
      Alert.alert('Connection error', 'Check your server address.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AI Digital Twin</Text>
      <Text style={styles.subtitle}>Your private self-reflection companion</Text>
      <Text style={styles.label}>Enter your participant code</Text>
      <TextInput style={styles.input} placeholder="e.g. P01" value={code} onChangeText={setCode} autoCapitalize="characters" />
      <TouchableOpacity style={styles.btn} onPress={handleLogin}>
        <Text style={styles.btnText}>Start</Text>
      </TouchableOpacity>
      <Text style={styles.note}>This app collects mood and reflection data for research only. No personal identifiers are stored.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#f5f5ff' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#4f46e5', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#555', textAlign: 'center', marginBottom: 32 },
  label: { fontSize: 14, color: '#333', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#fff', marginBottom: 16 },
  btn: { backgroundColor: '#4f46e5', borderRadius: 8, padding: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  note: { marginTop: 24, fontSize: 12, color: '#999', textAlign: 'center' },
});
