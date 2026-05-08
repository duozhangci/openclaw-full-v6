import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Colors } from './src/theme/colors';
import { AppNavigator } from './src/navigation/AppNavigator';
import { getSession, onAuthChange } from './src/services/supabase';

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [isOnboarded, setIsOnboarded] = useState(false);

  useEffect(() => {
    // Check if user has completed onboarding
    const checkAuth = async () => {
      try {
        const { data } = await getSession();
        // For now, skip auth and show onboarding
        // In production, check if user has a persona profile
        setIsOnboarded(false);
      } catch {
        setIsOnboarded(false);
      }
      setIsReady(true);
    };
    checkAuth();
  }, []);

  if (!isReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.accentPrimary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <AppNavigator />
    </>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: Colors.bgPrimary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});