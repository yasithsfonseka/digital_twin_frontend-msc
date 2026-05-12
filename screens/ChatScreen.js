import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';

// WebLLM runs in a WebView. This screen sends diary/mood context to it.
// For now we simulate the digital twin with a simple local prompt builder.

const SYSTEM_PROMPT = "You are a supportive self-reflection AI digital twin. You gently help the user reflect on their emotions and patterns. You are NOT a therapist. Never give medical advice. Keep responses to 3-4 sentences.";

export default function ChatScreen({ route }) {
  const { user_id } = route.params;
  const [messages, setMessages] = useState([
    { id: '0', role: 'assistant', text: "Hi! I'm your digital twin. Tell me how you're feeling or what's on your mind, and I'll help you reflect." }
  ]);
  const [input, setInput] = useState('');
  const flatList = useRef(null);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // --- Replace this block with actual WebLLM call ---
    // WebLLM integration: pass SYSTEM_PROMPT + conversation history to local model
    // For prototype: simulate response
    const response = await simulateWebLLM(input);
    // --------------------------------------------------

    setMessages(prev => [...prev, { id: (Date.now()+1).toString(), role: 'assistant', text: response }]);
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <FlatList
        ref={flatList}
        data={messages}
        keyExtractor={item => item.id}
        onContentSizeChange={() => flatList.current?.scrollToEnd()}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.aiBubble]}>
            <Text style={styles.bubbleText}>{item.text}</Text>
          </View>
        )}
      />
      <View style={styles.inputRow}>
        <TextInput style={styles.input} placeholder="Write here..." value={input} onChangeText={setInput} />
        <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
          <Text style={{ color: '#fff', fontWeight: 'bold' }}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

async function simulateWebLLM(userText) {
  // Replace this with actual WebLLM engine.chat() call
  return "That sounds like it was a challenging experience. What do you think triggered that feeling? Reflecting on the cause can help you understand your patterns better.";
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5ff' },
  bubble: { margin: 8, padding: 12, borderRadius: 12, maxWidth: '80%' },
  userBubble: { backgroundColor: '#4f46e5', alignSelf: 'flex-end' },
  aiBubble: { backgroundColor: '#fff', alignSelf: 'flex-start', borderWidth: 1, borderColor: '#e0e7ff' },
  bubbleText: { color: '#333', fontSize: 14 },
  inputRow: { flexDirection: 'row', padding: 12, borderTopWidth: 1, borderColor: '#e5e7eb', backgroundColor: '#fff' },
  input: { flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginRight: 8 },
  sendBtn: { backgroundColor: '#4f46e5', borderRadius: 8, padding: 10, justifyContent: 'center' },
});
