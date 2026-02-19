import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, TextInput, StyleSheet, Alert, Modal } from 'react-native';
import { FontAwesome, FontAwesome6 } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker'; 
import { saveData, getData, KEYS } from '../services/storage';

export function PostCard({ post, onUpdate }: { post: any, onUpdate: () => void }) {
  const [commentInput, setCommentInput] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(post.content);
  const [editImage, setEditImage] = useState(post.image || '');
  
  // --- ฟังก์ชันใหม่: จัดการการกดไลก์ ---
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  const handleLike = () => {
    if (isLiked) {
      setIsLiked(false);
      setLikeCount(0);
    } else {
      setIsLiked(true);
      setLikeCount(1);
    }
  };

  // --- ฟังก์ชันเดิม: จัดการคอมเมนต์ ---
  const handleAddComment = async () => {
    if (!commentInput.trim()) return;
    const allPosts = await getData(KEYS.POSTS) || [];
    const updatedPosts = allPosts.map((p: any) => {
      if (p.id === post.id) {
        const newComment = { 
          id: Date.now().toString(), 
          text: commentInput, 
          userName: "My Account",
          userPic: 'https://via.placeholder.com/100' 
        };
        return { ...p, comments: [...(p.comments || []), newComment] };
      }
      return p;
    });
    await saveData(KEYS.POSTS, updatedPosts);
    setCommentInput('');
    onUpdate();
  };

  const handleDeleteComment = async (commentId: string) => {
    Alert.alert("ลบคอมเมนต์", "คุณต้องการลบคอมเมนต์นี้ใช่หรือไม่?", [
      { text: "ยกเลิก" },
      { text: "ลบ", style: "destructive", onPress: async () => {
        const allPosts = await getData(KEYS.POSTS) || [];
        const updatedPosts = allPosts.map((p: any) => {
          if (p.id === post.id) {
            return { ...p, comments: (p.comments || []).filter((c: any) => c.id !== commentId) };
          }
          return p;
        });
        await saveData(KEYS.POSTS, updatedPosts);
        onUpdate();
      }}
    ]);
  };

  // --- ฟังก์ชันเดิม: ลบโพสต์ ---
  const handleDeletePost = async () => {
    Alert.alert("ลบโพสต์", "คุณแน่ใจใช่ไหมว่าจะลบโพสต์นี้?", [
      { text: "ยกเลิก" },
      { text: "ลบเลย", style: "destructive", onPress: async () => {
        const allPosts = await getData(KEYS.POSTS) || [];
        const updatedPosts = allPosts.filter((p: any) => p.id !== post.id);
        await saveData(KEYS.POSTS, updatedPosts);
        onUpdate();
      }}
    ]);
  };

  // --- ฟังก์ชันเดิม: เลือกรูปจากเครื่อง ---
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('ขอสิทธิ์', 'ต้องการสิทธิ์เข้าถึงรูปภาพเพื่อเปลี่ยนรูปครับ');
      return;
    }
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });
    if (!result.canceled) {
      setEditImage(result.assets[0].uri);
    }
  };

  const handleEditPost = async () => {
    const allPosts = await getData(KEYS.POSTS) || [];
    const updatedPosts = allPosts.map((p: any) => 
      p.id === post.id ? { ...p, content: editText, image: editImage } : p
    );
    await saveData(KEYS.POSTS, updatedPosts);
    setIsEditing(false);
    onUpdate();
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.userName}>{post.userName}</Text>
        <View style={{ flexDirection: 'row', gap: 15 }}>
          <TouchableOpacity onPress={() => setIsEditing(true)}><FontAwesome name="pencil" size={18} color="#666" /></TouchableOpacity>
          <TouchableOpacity onPress={handleDeletePost}><FontAwesome name="trash" size={18} color="red" /></TouchableOpacity>
        </View>
        {/* ลบตัวอักษร np ออกแล้วครับแก */}
      </View>
      
      {post.content ? <Text style={styles.content}>{post.content}</Text> : null}
      {post.image ? <Image source={{ uri: post.image }} style={styles.postImg} /> : null}

      {/* แถบปุ่มไลก์/คอมเมนต์ (ปรับปรุงให้กดไลก์เป็นสีฟ้าและขึ้นเลข 1) */}
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.actionBtn} onPress={handleLike}>
          <FontAwesome 
            name={isLiked ? "thumbs-up" : "thumbs-o-up"} 
            size={18} 
            color={isLiked ? "#1877f2" : "#666"} 
          />
          <Text style={[styles.actionText, { color: isLiked ? "#1877f2" : "#666" }]}>
             {likeCount > 0 ? `${likeCount} ` : ""}ไลก์
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}>
          <FontAwesome name="comment-o" size={18} color="#666" />
          <Text style={styles.actionText}> แสดงความคิดเห็น</Text>
        </TouchableOpacity>
      </View>

      {/* รายการคอมเมนต์ ฟังก์ชันเดิม */}
      <View style={styles.commentSection}>
        {post.comments?.map((c: any) => (
          <TouchableOpacity key={c.id} onLongPress={() => handleDeleteComment(c.id)} style={styles.commentContainer}>
            <Image source={{ uri: c.userPic }} style={styles.commentUserPic} />
            <View style={styles.commentBody}>
              <View style={styles.commentBubble}>
                <Text style={styles.commentName}>{c.userName}</Text>
                <Text style={styles.commentText}>{c.text}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* ช่องพิมพ์คอมเมนต์ ฟังก์ชันเดิม */}
      <View style={styles.inputArea}>
        <Image source={{ uri: 'https://via.placeholder.com/100' }} style={styles.smallAvatar} />
        <View style={styles.inputWrap}>
          <TextInput placeholder="เขียนความคิดเห็น..." value={commentInput} onChangeText={setCommentInput} style={styles.input} />
          <TouchableOpacity onPress={handleAddComment} disabled={!commentInput.trim()}>
            <FontAwesome name="send" size={16} color={commentInput.trim() ? "#1877f2" : "#ccc"} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal แก้ไขโพสต์ ฟังก์ชันเดิม */}
      <Modal visible={isEditing} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={{ fontWeight: 'bold', marginBottom: 15, fontSize: 16 }}>แก้ไขโพสต์</Text>
            <Text style={styles.label}>แก้ไขข้อความ:</Text>
            <TextInput style={styles.editInput} value={editText} onChangeText={setEditText} multiline />
            <Text style={styles.label}>แก้ไขรูปภาพจากเครื่อง:</Text>
            <TouchableOpacity style={styles.imageSelector} onPress={pickImage}>
              {editImage ? (
                <Image source={{ uri: editImage }} style={styles.previewImg} />
              ) : (
                <View style={styles.placeholderBox}>
                  <FontAwesome name="camera" size={24} color="#ccc" />
                  <Text style={{ color: '#ccc' }}>แตะเพื่อเปลี่ยนรูป</Text>
                </View>
              )}
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 15, marginTop: 20 }}>
              <TouchableOpacity onPress={() => setIsEditing(false)}><Text style={{ color: '#666' }}>ยกเลิก</Text></TouchableOpacity>
              <TouchableOpacity onPress={handleEditPost}><Text style={{ color: '#1877f2', fontWeight: 'bold' }}>บันทึก</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', marginBottom: 10, paddingVertical: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15, marginBottom: 8 },
  userName: { fontWeight: 'bold', fontSize: 16 },
  content: { paddingHorizontal: 15, marginBottom: 10, fontSize: 15 },
  postImg: { width: '100%', height: 300, resizeMode: 'cover', marginBottom: 10 },
  actionRow: { flexDirection: 'row', borderTopWidth: 0.5, borderBottomWidth: 0.5, borderColor: '#eee', paddingVertical: 8, marginHorizontal: 15, justifyContent: 'space-around' },
  actionBtn: { flexDirection: 'row', alignItems: 'center' },
  actionText: { marginLeft: 6, color: '#666', fontWeight: '500' },
  commentSection: { paddingHorizontal: 15, marginTop: 10 },
  commentContainer: { flexDirection: 'row', marginBottom: 12 },
  commentUserPic: { width: 36, height: 36, borderRadius: 18, marginRight: 8 },
  commentBody: { flex: 1 },
  commentBubble: { backgroundColor: '#f0f2f5', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18 },
  commentName: { fontWeight: 'bold', fontSize: 13, marginBottom: 2 },
  commentText: { fontSize: 14, color: '#050505' },
  inputArea: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, marginTop: 10 },
  smallAvatar: { width: 32, height: 32, borderRadius: 16, marginRight: 8 },
  inputWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0f2f5', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  input: { flex: 1, fontSize: 14, paddingVertical: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', padding: 20, borderRadius: 10, width: '85%' },
  label: { fontSize: 12, color: '#666', marginBottom: 5 },
  editInput: { borderBottomWidth: 1, borderColor: '#ddd', marginBottom: 15, padding: 5, fontSize: 14 },
  imageSelector: { width: '100%', height: 150, backgroundColor: '#f0f2f5', borderRadius: 8, overflow: 'hidden', justifyContent: 'center', alignItems: 'center', marginTop: 5 },
  previewImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  placeholderBox: { alignItems: 'center', gap: 5 }
});