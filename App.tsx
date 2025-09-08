// App.tsx
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { View, Text } from 'react-native';
import Tabs from './src/navigation/Tabs';
import {
  useFonts,
  Montserrat_400Regular,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from '@expo-google-fonts/montserrat';
import { supabase } from './src/lib/supabase';
import AuthScreen from './src/screens/AuthScreen';

export default function App() {
  const [loaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  // null = aún no sabemos; true = hay sesión; false = no hay
  const [hasSession, setHasSession] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      console.log('SESSION START:', { hasSession: !!data.session, userId: data.session?.user?.id });
      setHasSession(!!data.session);

      const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
        console.log('AUTH STATE CHANGED:', { hasSession: !!sess, userId: sess?.user?.id });
        setHasSession(!!sess);
      });

      return () => sub.subscription?.unsubscribe();
    })();
  }, []);

  if (!loaded || hasSession === null) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>Cargando…</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {hasSession ? <Tabs /> : <AuthScreen />}
    </NavigationContainer>
  );
}
