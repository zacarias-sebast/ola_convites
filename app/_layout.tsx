// app/_layout.tsx

import { useAuth } from '@/hooks/useAuth';
import { Stack, router, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function RootLayout() {
  const { session, loading } = useAuth();
  const segments = useSegments();

  useEffect(() => {
    if (loading) return;

    const naRotaAuth = segments[0] === 'auth';

    if (!session && !naRotaAuth) {
      // Não logado → redireciona para login
      router.replace('/auth');
    } else if (session && naRotaAuth) {
      // Já logado → redireciona para o app
      router.replace('/(tabs)');
    }
  }, [session, loading, segments]);

  // Splash de carregamento inicial
  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f43f5e' }}>
        <ActivityIndicator size="large" color="white" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#f43f5e' }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="auth" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="qrcode" options={{ animation: 'slide_from_right' }} />
      </Stack>
    </View>
  );
}
