import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

type Params = { user_id?: string };

const API_BASE = 'http://192.168.8.179:8000';

export default function Settings() {
  const { user_id } = useLocalSearchParams<Params>();
  const uid = (user_id || '').toString();
  const router = useRouter();

  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [aiReflectionEnabled, setAiReflectionEnabled] = useState(true);
  const [loadingDelete, setLoadingDelete] = useState(false);

  const logout = () => {
    router.replace('/');
  };

  const deleteData = () => {
    if (!uid) {
      Alert.alert('Missing user id', 'Go back and log in again.');
      return;
    }

    Alert.alert(
      'Delete all data?',
      'This will delete your questionnaire and mood logs.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoadingDelete(true);
              // adjust path to your actual delete endpoint, e.g. /auth/user/{user_id} or /user/{user_id}
              const res = await fetch(
                `${API_BASE}/user/${encodeURIComponent(uid)}`,
                { method: 'DELETE' }
              );
              if (!res.ok) throw new Error(`Server error: ${res.status}`);
              Alert.alert('Deleted', 'Your data has been deleted.', [
                { text: 'OK', onPress: () => router.replace('/') },
              ]);
            } catch (e: any) {
              Alert.alert('Error', e.message || 'Could not delete data.');
            } finally {
              setLoadingDelete(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      <Text style={styles.sub}>Participant: {uid}</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Allow camera for AI twin</Text>
        <Switch value={cameraEnabled} onValueChange={setCameraEnabled} />
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Enable AI reflections</Text>
        <Switch
          value={aiReflectionEnabled}
          onValueChange={setAiReflectionEnabled}
        />
      </View>

      <TouchableOpacity style={styles.btn} onPress={logout}>
        <Text style={styles.btnText}>Logout</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.btn, styles.btnDanger, loadingDelete && { opacity: 0.6 }]}
        onPress={deleteData}
        disabled={loadingDelete}
      >
        <Text style={styles.btnText}>
          {loadingDelete ? 'Deleting...' : 'Delete all my data'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f9fafb' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 4, color: '#111827' },
  sub: { fontSize: 14, color: '#6b7280', marginBottom: 16 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
  },
  label: { fontSize: 15, color: '#111827', flex: 1, marginRight: 8 },
  btn: {
    marginTop: 20,
    backgroundColor: '#4f46e5',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnDanger: { backgroundColor: '#dc2626' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});