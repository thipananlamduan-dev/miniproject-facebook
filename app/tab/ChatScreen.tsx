import React from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, SafeAreaView } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

export default function ChatScreen({ navigation }: any) {
  // ข้อมูลแชท (จำลองชื่อและรูปโปรไฟล์ผม)
  const chatList = [
    { 
      id: '1', 
      name: 'Gemini (AI)', 
      lastMsg: 'สวัสดีครับ! มีอะไรให้ช่วยไหม?', 
      time: '11:30', 
      pic: 'https://img5.pic.in.th/file/secure-sv1/gemini_logo.png' // รูปโปรไฟล์วงกลม
    },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>แชท</Text>
        <TouchableOpacity><FontAwesome name="edit" size={20} color="#000" /></TouchableOpacity>
      </View>

      <FlatList
        data={chatList}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.chatItem} 
            onPress={() => navigation.navigate('ChatDetail', { userName: item.name })}
          >
            <Image source={{ uri: item.pic }} style={styles.profilePic} />
            <View style={styles.chatInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.userName}>{item.name}</Text>
                <Text style={styles.timeText}>{item.time}</Text>
              </View>
              <Text style={styles.lastMsg} numberOfLines={1}>{item.lastMsg}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: 'bold' },
  chatItem: { flexDirection: 'row', paddingHorizontal: 15, paddingVertical: 12, alignItems: 'center' },
  profilePic: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#f0f2f5' }, // รูปวงกลม
  chatInfo: { flex: 1, marginLeft: 15, justifyContent: 'center' },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  userName: { fontSize: 16, fontWeight: '600' },
  timeText: { fontSize: 12, color: '#888' },
  lastMsg: { fontSize: 14, color: '#888' },
});