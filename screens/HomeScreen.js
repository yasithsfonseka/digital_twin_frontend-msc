import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

export default function HomeScreen({ navigation, route }) {
  const { user_id } = route.params;
  const cards = [
    { title: "Daily Check-in", icon: "📝", screen: "MoodLog", color: "#e0e7ff" },
    { title: "Talk to Twin", icon: "🤖", screen: "Chat", color: "#fce7f3" },
    { title: "Weekly Summary", icon: "📊", screen: "Summary", color: "#d1fae5" },
    { title: "Questionnaire", icon: "📋", screen: "Questionnaire", color: "#fef3c7" },
    { title: "Settings", icon: "⚙️", screen: "Settings", color: "#f3f4f6" },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.greeting}>Hello, {user_id} 👋</Text>
      <Text style={styles.sub}>What would you like to do today?</Text>
      {cards.map((c) => (
        <TouchableOpacity key={c.screen} style={[styles.card, { backgroundColor: c.color }]} onPress={() => navigation.navigate(c.screen, { user_id })}>
          <Text style={styles.icon}>{c.icon}</Text>
          <Text style={styles.cardTitle}>{c.title}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#f5f5ff' },
  greeting: { fontSize: 22, fontWeight: 'bold', color: '#4f46e5', marginBottom: 4 },
  sub: { fontSize: 14, color: '#777', marginBottom: 20 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 18, borderRadius: 14, marginBottom: 14, elevation: 2 },
  icon: { fontSize: 28, marginRight: 14 },
  cardTitle: { fontSize: 17, fontWeight: '600', color: '#333' },
});
