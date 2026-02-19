import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import TabNavigator from './app/tab/Index'; // ตรวจสอบ Path ให้ตรงกับโปรเจกต์คุณ
import ChatScreen from './app/tab/ChatScreen';
import ChatDetail from './app/tab/ChatDetail'; // เพิ่มบรรทัดนี้เพื่อแก้ Error

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* หน้าหลักที่มี 3 แท็บ (Home, Reels, Profile) */}
        <Stack.Screen name="MainTabs" component={TabNavigator} />

        {/* หน้ารวมแชท (Chat List) */}
        <Stack.Screen 
          name="Chat" 
          component={ChatScreen} 
          options={{ headerShown: true, title: 'แชท' }} 
        />

        {/* หน้าคุยแชทข้างใน (Chat Detail) - เพิ่มหน้านี้เข้าไปครับ */}
        <Stack.Screen 
          name="ChatDetail" 
          component={ChatDetail} 
          options={{ headerShown: false }} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}