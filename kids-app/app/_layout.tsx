import React from 'react';
import { Stack } from 'expo-router';
import { BackgroundMusicProvider } from '../src/audio/BackgroundMusic';
export default function Layout() {
  return <BackgroundMusicProvider><Stack screenOptions={{ headerShown: false }} /></BackgroundMusicProvider>;
}
