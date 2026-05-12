import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

type Params = { user_id?: string };

type Message = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
};

export default function Chat() {
  const { user_id } = useLocalSearchParams<Params>();
  const uid = user_id ?? 'User';

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      text: `Hi ${uid}! I'm your digital twin. Tell me how you're feeling or what happened today, and I'll help you reflect.`,
    },
  ]);
  const [input, setInput] = useState('');
  const flatList = useRef<FlatList<Message>>(null);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    const responseText = await simulateTwinReply(input);
    const aiMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      text: responseText,
    };
    setMessages((prev) => [...prev, aiMsg]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <FlatList
        ref={flatList}
        data={messages}
        keyExtractor={(item) => item.id}
        onContentSizeChange={() => flatList.current?.scrollToEnd()}
        renderItem={({ item }) => (
          <View
            style={[
              styles.bubble,
              item.role === 'user' ? styles.userBubble : styles.aiBubble,
            ]}
          >
            <Text style={item.role === 'user' ? styles.userText : styles.aiText}>{item.text}</Text>
          </View>
        )}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Write here..."
          value={input}
          onChangeText={setInput}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

async function simulateTwinReply(userText: string): Promise<string> {
  // Placeholder — later you’ll call WebLLM here.
  return "Thank you for sharing that. What do you think triggered those feelings today? Noticing your triggers can help you understand your patterns better.";
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5ff' },
  bubble: { margin: 8, padding: 12, borderRadius: 12, maxWidth: '80%' },
  userBubble: { backgroundColor: '#4f46e5', alignSelf: 'flex-end' },
  aiBubble: { backgroundColor: '#fff', alignSelf: 'flex-start', borderWidth: 1, borderColor: '#e0e7ff' },
  userText: { color: '#fff', fontSize: 14 },
  aiText: { color: '#333', fontSize: 14 },
  inputRow: {
    flexDirection: 'row',
    padding: 12,
    borderTopWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
  input: { flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginRight: 8 },
  sendBtn: { backgroundColor: '#4f46e5', borderRadius: 8, paddingHorizontal: 16, justifyContent: 'center' },
  sendText: { color: '#fff', fontWeight: 'bold' },
});