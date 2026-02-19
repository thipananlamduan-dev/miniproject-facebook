import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Alert, SafeAreaView } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

export default function ChatDetail({ route, navigation }: any) {
  const { userName } = route.params;
  const [messages, setMessages] = useState([
    { id: '1', text: 'สวัสดี! เป็นยังไงบ้าง?', sender: 'other' },
  ]);
  const [input, setInput] = useState('');

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages([...messages, { id: Date.now().toString(), text: input, sender: 'me' }]);
    setInput('');
  };

  const deleteMessage = (id: string) => {
    Alert.alert("ลบข้อความ", "ลบข้อความนี้ใช่หรือไม่?", [
      { text: "ยกเลิก" },
      { text: "ลบ", style: "destructive", onPress: () => setMessages(messages.filter(m => m.id !== id)) }
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header แชทด้านใน */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <FontAwesome name="chevron-left" size={20} color="#1877f2" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{userName}</Text>
          <View style={{ width: 20 }} />
        </View>

        <ScrollView contentContainerStyle={{ padding: 15 }}>
          {messages.map((m) => (
            <TouchableOpacity key={m.id} onLongPress={() => deleteMessage(m.id)} style={[styles.msgWrapper, m.sender === 'me' ? styles.myMsg : styles.otherMsg]}>
              <View style={[styles.bubble, m.sender === 'me' ? styles.myBubble : styles.otherBubble]}>
                <Text style={{ color: m.sender === 'me' ? '#fff' : '#000', fontSize: 16 }}>{m.text}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Input ที่ขยับขึ้นมาไม่เบียดขอบ */}
        <View style={styles.inputArea}>
          <View style={styles.inputWrap}>
            <TextInput placeholder="พิมพ์ข้อความ..." value={input} onChangeText={setInput} style={styles.input} />
            <TouchableOpacity onPress={sendMessage}><FontAwesome name="send" size={18} color="#1877f2" /></TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 15, 
    paddingBottom: 15,
    // แก้ไขจุดนี้: เพิ่ม paddingTop เพื่อหลบติ่งหน้าจอ
    paddingTop: Platform.OS === 'ios' ? 20 : 55, 
    borderBottomWidth: 0.5, 
    borderBottomColor: '#eee',
    backgroundColor: '#fff'
  },
  headerTitle: { 
    fontSize: 18, 
    fontWeight: 'bold',
    color: '#000'
  },
  msgWrapper: { marginBottom: 10, maxWidth: '80%' },
  myMsg: { alignSelf: 'flex-end' },
  otherMsg: { alignSelf: 'flex-start' },
  bubble: { padding: 12, borderRadius: 20 },
  myBubble: { backgroundColor: '#1877f2' },
  otherBubble: { backgroundColor: '#f0f2f5' },
  inputArea: { paddingHorizontal: 15, paddingBottom: 25, paddingTop: 10, borderTopWidth: 0.5, borderTopColor: '#eee' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0f2f5', borderRadius: 25, paddingHorizontal: 15 },
  input: { flex: 1, paddingVertical: 10 }
});