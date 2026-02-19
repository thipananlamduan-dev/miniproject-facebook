import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, FlatList, Image, TouchableOpacity, SafeAreaView, Modal, TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert, Share } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

interface CommentType {
  id: string;
  user: string;
  text: string;
  userPic: string;
}

export default function ReelsScreen() {
  const [showComments, setShowComments] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [likedIds, setLikedIds] = useState<string[]>([]);
  
  // 2. ระบุ Type ให้ State เป็น <CommentType[]>
  const [listComments, setListComments] = useState<CommentType[]>([]);

  const toggleLike = (id: string) => {
    setLikedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleAddComment = () => {
    if (!commentInput.trim()) return;
    const freshComment: CommentType = {
      id: Date.now().toString(),
      user: 'My Account',
      text: commentInput,
      userPic: 'https://via.placeholder.com/100',
    };
    setListComments([freshComment, ...listComments]);
    setCommentInput('');
  };

  const handleDeleteComment = (commentId: string) => {
    Alert.alert("ลบคอมเมนต์", "คุณต้องการลบคอมเมนต์นี้ใช่หรือไม่?", [
      { text: "ยกเลิก" },
      { text: "ลบ", style: "destructive", onPress: () => {
        setListComments(prev => prev.filter(c => c.id !== commentId));
      }}
    ]);
  };

  const renderItem = ({ item }: any) => {
    const isLiked = likedIds.includes(item.id);
    return (
      <View style={styles.videoContainer}>
        <View style={[styles.fullVideo, { backgroundColor: '#000' }]} />
        <SafeAreaView style={styles.overlay}>
          <View style={styles.bottomContent}>
            <Text style={styles.userName}>@Toro Ricklx</Text>
            <Text style={styles.description}>สีดำในนี้คืออะไร</Text>
          </View>
          <View style={styles.sideButtons}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => toggleLike(item.id)}>
              <FontAwesome name={isLiked ? "heart" : "heart-o"} size={30} color={isLiked ? "#ff4d4d" : "#fff"} />
              <Text style={styles.actionText}>{isLiked ? '1' : '0'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={() => setShowComments(true)}>
              <FontAwesome name="commenting" size={30} color="#fff" />
              <Text style={styles.actionText}>{listComments.length}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={() => Share.share({ message: 'ดู Reels นี้สิ!' })}>
              <FontAwesome name="share" size={30} color="#fff" />
              <Text style={styles.actionText}>แชร์</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>

        <Modal visible={showComments} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <TouchableOpacity style={{ flex: 1 }} onPress={() => setShowComments(false)} />
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.commentSheet}>
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>ความคิดเห็น</Text>
                <TouchableOpacity onPress={() => setShowComments(false)}><FontAwesome name="close" size={20} color="#666" /></TouchableOpacity>
              </View>
              <ScrollView style={{ flex: 1, padding: 15 }}>
                {listComments.length === 0 ? (
                  <View style={{ alignItems: 'center', marginTop: 50 }}>
                    <Text style={{ color: '#999' }}>ยังไม่มีใครเม้นเลย... แกประเดิมคนแรกสิ!</Text>
                  </View>
                ) : (
                  listComments.map((c: CommentType) => ( // 3. ใส่ Type ให้ c ตรงนี้
                    <TouchableOpacity key={c.id} onLongPress={() => handleDeleteComment(c.id)} style={styles.commentItem}>
                      <Image source={{ uri: c.userPic }} style={styles.commentAvatar} />
                      <View style={styles.commentBubble}>
                        <Text style={styles.commentUser}>{c.user}</Text>
                        <Text style={styles.commentText}>{c.text}</Text>
                      </View>
                    </TouchableOpacity>
                  ))
                )}
              </ScrollView>
              <View style={styles.inputArea}>
                <TextInput style={styles.input} placeholder="เพิ่มความเห็น..." value={commentInput} onChangeText={setCommentInput} />
                <TouchableOpacity onPress={handleAddComment} disabled={!commentInput.trim()}>
                  <FontAwesome name="send" size={20} color={commentInput.trim() ? "#1877f2" : "#ccc"} />
                </TouchableOpacity>
              </View>
            </KeyboardAvoidingView>
          </View>
        </Modal>
      </View>
    );
  };

  return <FlatList data={[{id: '1'}]} renderItem={renderItem} keyExtractor={(item) => item.id} pagingEnabled showsVerticalScrollIndicator={false} />;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  videoContainer: { width: width, height: height, backgroundColor: '#000' },
  fullVideo: { width: '100%', height: '100%', position: 'absolute' },
  overlay: { position: 'absolute', bottom: 120, left: 0, right: 0, flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 15 },
  bottomContent: { flex: 1, marginBottom: 10 },
  userName: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  description: { color: '#fff', fontSize: 14 },
  sideButtons: { alignItems: 'center', gap: 20 },
  actionBtn: { alignItems: 'center' },
  actionText: { color: '#fff', fontSize: 12, marginTop: 5, fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  commentSheet: { height: '75%', backgroundColor: '#fff', borderTopLeftRadius: 25, borderTopRightRadius: 25 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, borderBottomWidth: 0.5, borderColor: '#eee' },
  sheetTitle: { fontWeight: 'bold', fontSize: 16 },
  commentItem: { flexDirection: 'row', marginBottom: 15 },
  commentAvatar: { width: 36, height: 36, borderRadius: 18, marginRight: 10 },
  commentBubble: { backgroundColor: '#f0f2f5', padding: 12, borderRadius: 18, flex: 1 },
  commentUser: { fontWeight: 'bold', fontSize: 13, marginBottom: 2 },
  commentText: { fontSize: 14 },
  inputArea: { flexDirection: 'row', alignItems: 'center', padding: 15, borderTopWidth: 0.5, borderColor: '#eee', marginBottom: Platform.OS === 'ios' ? 25 : 10 },
  input: { flex: 1, backgroundColor: '#f0f2f5', borderRadius: 20, paddingHorizontal: 15, paddingVertical: 10, marginRight: 10 }
});