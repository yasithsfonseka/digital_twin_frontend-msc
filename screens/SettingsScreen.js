import React, { useState } from 'react';
import { View, Text, Switch, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen({ navigation }) {
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [aiEnabled, setAiEnabled] = useState(true);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('user_id');
    navigation.replace('Login');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Settings</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Enable Camera (Emotion Detection)</Text>
        <Switch value={cameraEnabled} onValueChange={setCameraEnabled} />
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Enable AI Reflections</Text>
        <Switch value={aiEnabled} onValueChange={setAiEnabled} />
      </View>

      <Text style={styles.note}>
        Your data is stored anonymously. Conversations with your digital twin never leave your device (processed locally).
      </Text>

      <TouchableOpacity style={styles.dangerBtn} onPress={() => Alert.alert('Delete Data', 'This will remove all your logs.', [
        { text: 'Cancel' }, { text: 'Delete', style: 'destructive', onPress: () => {} }
      ])}>
        <Text style={styles.dangerText}>Delete My Data</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#f5f5ff' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#4f46e5', marginBottom: 24 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 16, borderRadius: 10, marginBottom: 12 },
  label: { fontSize: 14, color: '#333', flex: 1, marginRight: 12 },
  note: { fontSize: 12, color: '#999', textAlign: 'center', marginVertical: 20 },
  dangerBtn: { backgroundColor: '#fee2e2', borderRadius: 8, padding: 14, alignItems: 'center', marginBottom: 12 },
  dangerText: { color: '#ef4444', fontWeight: '600' },
  logoutBtn: { backgroundColor: '#e0e7ff', borderRadius: 8, padding: 14, alignItems: 'center' },
  logoutText: { color: '#4f46e5', fontWeight: '600' },
});
