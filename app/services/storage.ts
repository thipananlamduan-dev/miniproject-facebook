import AsyncStorage from '@react-native-async-storage/async-storage';

export const KEYS = {
  POSTS: 'fb_v4_posts',
  STORIES: 'fb_v4_stories',
  PROFILE: 'fb_v4_profile',
};

export const saveData = async (key: string, value: any) => {
  await AsyncStorage.setItem(key, JSON.stringify(value));
};

export const getData = async (key: string) => {
  const res = await AsyncStorage.getItem(key);
  return res ? JSON.parse(res) : null;
};