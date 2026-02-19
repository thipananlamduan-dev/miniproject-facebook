import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { FontAwesome } from '@expo/vector-icons';

// Import หน้าต่างๆ มาใช้งาน
import HomeScreen from './HomeScreen';
import ReelsScreen from './ReelsScreen'; // ไฟล์ Reels ตัวใหม่ที่เราเพิ่งสร้าง
import ProfileScreen from './ProfileScreen';

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#1877f2', // สีไอคอนเมื่อกดเลือก
        tabBarInactiveTintColor: 'gray',   // สีไอคอนเมื่อไม่ได้เลือก
        headerShown: false,                // ซ่อน Header ด้านบนของทุกหน้า
        tabBarStyle: { paddingBottom: 5, height: 60 },
      }}
    >
      {/* 1. หน้า Home (หน้าหลัก) */}
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color }) => <FontAwesome name="home" size={26} color={color} />,
        }} 
      />

      {/* 2. หน้า Reels (วิดีโอ) - แก้ไขให้มีแค่อันเดียวเพื่อไม่ให้ Error */}
      <Tab.Screen 
        name="Reels" 
        component={ReelsScreen} 
        options={{
          tabBarLabel: 'Reels',
          tabBarIcon: ({ color }) => <FontAwesome name="play-circle" size={26} color={color} />,
        }} 
      />

      {/* 3. หน้า Profile (โปรไฟล์) */}
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color }) => <FontAwesome name="user-circle" size={26} color={color} />,
        }} 
      />
    </Tab.Navigator>
  );
}