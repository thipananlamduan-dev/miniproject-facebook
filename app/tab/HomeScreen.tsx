import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, TextInput, Modal, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useIsFocused } from '@react-navigation/native';
import { PostCard } from '../components/PostCard';
import { saveData, getData, KEYS } from '../services/storage';

// เพิ่ม navigation เข้ามาใน Props เพื่อให้ปุ่มแชททำงานได้
export default function HomeScreen({ navigation }: any) {
  const [posts, setPosts] = useState<any[]>([]);
  const [stories, setStories] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [selectedStory, setSelectedStory] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const isFocused = useIsFocused();

  // ฟังก์ชันโหลดข้อมูลเดิม (ห้ามลบ)
  const loadData = async () => {
    const p = await getData(KEYS.POSTS);
    const s = await getData(KEYS.STORIES);
    const prof = await getData(KEYS.PROFILE);
    if (p) setPosts(p);
    if (s) setStories(s);
    if (prof) setProfile(prof);
  };

  useEffect(() => { if (isFocused) loadData(); }, [isFocused]);

  // ฟังก์ชันการโพสต์เดิม
  const handlePost = async (img: string | null = null) => {
    if (!input && !img) return;
    const newPost = { 
      id: Date.now().toString(), 
      userName: profile?.name || "My Account", 
      content: input, 
      image: img, 
      likes: 0, 
      comments: [] 
    };
    const updated = [newPost, ...posts];
    setPosts(updated);
    await saveData(KEYS.POSTS, updated);
    setInput('');
  };

  // ฟังก์ชันเพิ่มสตอรี่เดิม
  const addStory = async () => {
    let res = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true });
    if (!res.canceled) {
      const newStory = { id: Date.now().toString(), image: res.assets[0].uri, isHighlight: false, hlName: '' };
      const updated = [newStory, ...stories];
      setStories(updated);
      await saveData(KEYS.STORIES, updated);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#f0f2f5' }}>
      {/* Header: ปรับให้ปุ่มแชทกดไปหน้า Chat ได้ */}
      <View style={styles.header}>
        <Text style={styles.logo}>facebook</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Chat')}>
          <FontAwesome name="comments" size={26} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView>
        {/* PostBox: ปรับระยะห่างระหว่าง Input และไอคอนรูปภาพ */}
        <View style={styles.postBox}>
          <TextInput 
            placeholder="คุณกำลังคิดอะไรอยู่?" 
            value={input} 
            onChangeText={setInput} 
            style={styles.input}
          />
          <View style={styles.postActions}>
            <TouchableOpacity onPress={async () => { 
              let res = await ImagePicker.launchImageLibraryAsync({allowsEditing: true}); 
              if(!res.canceled) handlePost(res.assets[0].uri) 
            }}>
              <FontAwesome name="image" size={24} color="green" />
            </TouchableOpacity>
            
            <TouchableOpacity onPress={() => handlePost()} style={styles.btn}>
              <Text style={{color:'#fff', fontWeight: 'bold'}}>โพสต์</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Story Area (ฟังก์ชันเดิม) */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.storyArea}>
          <TouchableOpacity onPress={addStory} style={styles.addStoryCard}>
            <View style={styles.plus}><FontAwesome name="plus" color="#fff"/></View>
            <Text style={{marginTop:25, fontSize:12, fontWeight:'bold'}}>สร้างสตอรี่</Text>
          </TouchableOpacity>
          {stories.map(s => (
            <TouchableOpacity key={s.id} onPress={() => setSelectedStory(s)}>
              <Image source={{uri: s.image}} style={styles.storyImg}/>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {posts.map(item => <PostCard key={item.id} post={item} onUpdate={loadData} />)}
      </ScrollView>

      {/* Modal ดูสตอรี่: ปรับให้หัวขยับขึ้นบนและไม่ทับรูป */}
      <Modal visible={!!selectedStory} animationType="fade">
        <View style={{ flex: 1, backgroundColor: '#000' }}>
          <View style={styles.storyTopContainer}>
            <View style={styles.progressBarRow}>
              {stories.map((_, i) => (
                <View key={i} style={[styles.progressStep, { backgroundColor: stories[i].id === selectedStory?.id ? '#fff' : 'rgba(255,255,255,0.3)' }]} />
              ))}
            </View>
            <View style={styles.storyInfoBar}>
              <View style={{flexDirection:'row', alignItems:'center'}}>
                <Image source={{uri: profile?.pic || 'https://via.placeholder.com/100'}} style={styles.userStoryPic}/>
                <Text style={{color:'#fff', fontWeight:'bold'}}>{profile?.name || "My Account"}</Text>
              </View>
              <View style={{flexDirection:'row', alignItems:'center'}}>
                <TouchableOpacity onPress={async () => {
                  const updated = stories.filter(s => s.id !== selectedStory.id);
                  setStories(updated); await saveData(KEYS.STORIES, updated); setSelectedStory(null);
                }} style={{marginRight:20}}><FontAwesome name="trash" size={22} color="#ff4d4d"/></TouchableOpacity>
                <TouchableOpacity onPress={() => setSelectedStory(null)}><FontAwesome name="close" size={28} color="#fff"/></TouchableOpacity>
              </View>
            </View>
          </View>
          <View style={styles.storyImageContent}>
            <Image source={{ uri: selectedStory?.image }} style={styles.fullImgContain} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    paddingHorizontal: 15, 
    paddingBottom: 10,
    backgroundColor: '#fff', 
    paddingTop: 50,
    alignItems: 'center'
  },
  logo: { fontSize: 28, fontWeight: 'bold', color: '#1877f2' },
  postBox: { 
    backgroundColor: '#fff', 
    padding: 12, 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  input: { 
    flex: 1, 
    backgroundColor: '#f0f2f5', 
    borderRadius: 20, 
    paddingHorizontal: 15, 
    paddingVertical: 8,
    marginRight: 12 
  },
  postActions: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 15 // เพิ่มระยะห่างให้ไอคอนและปุ่มโพสต์
  },
  btn: { 
    backgroundColor: '#1877f2', 
    paddingHorizontal: 15, 
    paddingVertical: 8, 
    borderRadius: 8 
  },
  storyArea: { padding: 10, backgroundColor: '#fff', marginBottom: 10 },
  storyImg: { width: 100, height: 160, borderRadius: 10, marginRight: 10 },
  addStoryCard: { width: 100, height: 160, borderWidth: 1, borderColor: '#ddd', borderRadius: 10, marginRight: 10, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 10 },
  plus: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#1877f2', alignItems: 'center', justifyContent: 'center', position: 'absolute', top: 95, borderWidth: 2, borderColor: '#fff' },
  
  // สไตล์ Story (ขยับขึ้นด้านบน 40)
  storyTopContainer: { paddingTop: 40, backgroundColor: '#000', paddingBottom: 10 },
  progressBarRow: { flexDirection: 'row', paddingHorizontal: 10, gap: 4, marginBottom: 10 },
  progressStep: { height: 2, flex: 1, borderRadius: 1 },
  storyInfoBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15, alignItems: 'center' },
  userStoryPic: { width: 38, height: 38, borderRadius: 19, marginRight: 10, borderWidth: 1, borderColor: '#fff' },
  storyImageContent: { flex: 1, backgroundColor: '#000', justifyContent: 'center' },
  fullImgContain: { width: '100%', height: '100%', resizeMode: 'contain' }
});