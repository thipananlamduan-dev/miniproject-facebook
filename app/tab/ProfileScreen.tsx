import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, StyleSheet, Modal, TextInput } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { FontAwesome } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { getData, saveData, KEYS } from '../services/storage';
import { PostCard } from '../components/PostCard';

export default function ProfileScreen() {
  const isFocused = useIsFocused();
  const [profile, setProfile] = useState({ name: 'User Name', bio: 'ตั้งสังเขปที่นี่...', pic: 'https://via.placeholder.com/150', cover: 'https://via.placeholder.com/400x200' });
  const [posts, setPosts] = useState<any[]>([]);
  const [allStories, setAllStories] = useState<any[]>([]);
  const [showPicker, setShowPicker] = useState(false);
  const [hlNameInput, setHlNameInput] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [viewingHl, setViewingHl] = useState<any>(null);

  const loadData = async () => {
    const p = await getData(KEYS.PROFILE);
    const postData = await getData(KEYS.POSTS);
    const storyData = await getData(KEYS.STORIES) || [];
    if (p) setProfile(p);
    if (postData) setPosts(postData);
    setAllStories(storyData);
  };
  useEffect(() => { if (isFocused) loadData(); }, [isFocused]);

  const saveHighlight = async () => {
    const updated = allStories.map(s => selectedIds.includes(s.id) ? { ...s, isHighlight: true, hlName: hlNameInput.trim() || 'ไฮไลท์' } : s);
    setAllStories(updated); await saveData(KEYS.STORIES, updated);
    setShowPicker(false); setHlNameInput(''); setSelectedIds([]);
  };

  const pickImage = async (type: 'pic' | 'cover') => {
    let res = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: type === 'pic' ? [1,1] : [16,9] });
    if (!res.canceled) {
      const newP = { ...profile, [type]: res.assets[0].uri };
      setProfile(newP); await saveData(KEYS.PROFILE, newP);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#fff' }}>
      <TouchableOpacity onPress={() => pickImage('cover')}><Image source={{ uri: profile.cover }} style={{ height: 180, backgroundColor: '#ddd' }} /></TouchableOpacity>
      <View style={{ alignItems: 'center', marginTop: -50 }}>
        <TouchableOpacity onPress={() => pickImage('pic')}><Image source={{ uri: profile.pic }} style={styles.avatar} /></TouchableOpacity>
        <TextInput style={styles.nameInput} value={profile.name} onChangeText={(t) => setProfile({...profile, name: t})} onBlur={() => saveData(KEYS.PROFILE, profile)} />
        <TextInput style={styles.bioInput} value={profile.bio} onChangeText={(t) => setProfile({...profile, bio: t})} onBlur={() => saveData(KEYS.PROFILE, profile)} />
      </View>

      <View style={{ padding: 15 }}>
        <Text style={{ fontWeight: 'bold', marginBottom: 10 }}>ไฮไลท์สตอรี่</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity onPress={() => setShowPicker(true)} style={styles.addHlBtn}><FontAwesome name="plus" size={20} color="#1877f2" /></TouchableOpacity>
          {allStories.filter(s => s.isHighlight).map(s => (
            <TouchableOpacity key={s.id} onPress={() => setViewingHl(s)} style={{alignItems:'center', marginRight:15}}>
              <Image source={{ uri: s.image }} style={styles.hlImg} />
              <Text style={{fontSize:10, marginTop:5}}>{s.hlName}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <Modal visible={!!viewingHl} animationType="fade">
        <View style={{ flex: 1, backgroundColor: '#000' }}>
          <View style={styles.storyTopContainer}>
            <View style={styles.progressBarRow}><View style={[styles.progressStep, { backgroundColor: '#fff' }]} /></View>
            <View style={styles.storyInfoBar}>
              <View style={{flexDirection:'row', alignItems:'center'}}>
                <Image source={{uri: profile.pic}} style={styles.userStoryPic}/>
                <View><Text style={{color:'#fff', fontWeight:'bold'}}>{profile.name}</Text><Text style={{color:'rgba(255,255,255,0.7)', fontSize:12}}>{viewingHl?.hlName}</Text></View>
              </View>
              <View style={{flexDirection:'row', alignItems:'center'}}>
                <TouchableOpacity onPress={async () => {
                  const updated = allStories.map(s => s.id === viewingHl.id ? {...s, isHighlight: false} : s);
                  setAllStories(updated); await saveData(KEYS.STORIES, updated); setViewingHl(null);
                }} style={{marginRight:20}}><FontAwesome name="trash" size={22} color="#ff4d4d"/></TouchableOpacity>
                <TouchableOpacity onPress={() => setViewingHl(null)}><FontAwesome name="close" size={28} color="#fff"/></TouchableOpacity>
              </View>
            </View>
          </View>
          <View style={styles.storyImageContent}><Image source={{ uri: viewingHl?.image }} style={styles.fullImgContain} /></View>
        </View>
      </Modal>

      <Modal visible={showPicker} animationType="slide">
        <View style={{ flex: 1, padding: 40 }}>
          <Text style={{ fontSize: 20, fontWeight: 'bold' }}>สร้างไฮไลท์</Text>
          <TextInput placeholder="ชื่อไฮไลท์..." value={hlNameInput} onChangeText={setHlNameInput} style={styles.hlNameInput} />
          <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {allStories.map(s => (
              <TouchableOpacity key={s.id} onPress={() => setSelectedIds(prev => prev.includes(s.id) ? prev.filter(i => i!==s.id) : [...prev, s.id])}>
                <Image source={{ uri: s.image }} style={[styles.pickerImg, { borderWidth: selectedIds.includes(s.id) ? 4 : 0, borderColor: '#1877f2' }]} />
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity onPress={saveHighlight} style={styles.saveBtn}><Text style={{color:'#fff', textAlign:'center'}}>เสร็จสิ้น</Text></TouchableOpacity>
        </View>
      </Modal>

      <View style={{ backgroundColor: '#f0f2f5', paddingTop: 10 }}>{posts.map(p => <PostCard key={p.id} post={p} onUpdate={loadData} />)}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: '#fff' },
  nameInput: { fontSize: 22, fontWeight: 'bold', marginTop: 10, textAlign: 'center' },
  bioInput: { color: 'gray', textAlign: 'center', marginBottom: 10 },
  hlImg: { width: 60, height: 60, borderRadius: 30, borderWidth: 2, borderColor: '#1877f2' },
  addHlBtn: { width: 60, height: 60, borderRadius: 30, borderWidth: 1, borderColor: '#ddd', alignItems: 'center', justifyContent: 'center', marginRight: 15 },
  storyTopContainer: { paddingTop: 30, backgroundColor: '#000', paddingBottom: 5 },
  progressBarRow: { flexDirection: 'row', paddingHorizontal: 10, gap: 4, marginBottom: 8 },
  progressStep: { height: 2, flex: 1, borderRadius: 1 },
  storyInfoBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15, alignItems: 'center', height: 45 },
  userStoryPic: { width: 38, height: 38, borderRadius: 19, marginRight: 10, borderWidth: 1, borderColor: '#fff' },
  storyImageContent: { flex: 1, backgroundColor: '#000', justifyContent: 'center' },
  fullImgContain: { width: '100%', height: '100%', resizeMode: 'contain' },
  pickerImg: { width: 100, height: 100, margin: 5 },
  saveBtn: { backgroundColor: '#1877f2', padding: 15, borderRadius: 10, marginTop: 20 },
  hlNameInput: { borderBottomWidth: 1, borderColor: '#ccc', marginVertical: 20, padding: 5 }
});