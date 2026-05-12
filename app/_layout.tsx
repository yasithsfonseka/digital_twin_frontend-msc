import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useContext, useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { AuthContext, AuthProvider } from "./AuthContext";

SplashScreen.preventAutoHideAsync();

function RootLayout() {
  const { auth } = useContext(AuthContext);
  const router = useRouter();
  const segments = useSegments();

  const inAuthGroup = segments[0] === "(tabs)";

  useEffect(() => {
    if (auth.loading) return;

    // If user is logged in, navigate to home
    if (auth.userId && !inAuthGroup) {
      router.replace("/HomeScreen");
    }
    // If user is not logged in, navigate to login
    else if (!auth.userId && inAuthGroup) {
      router.replace("/(tabs)");
    }

    SplashScreen.hideAsync();
  }, [auth.loading, auth.userId, inAuthGroup]);

  if (auth.loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {auth.userId ? (
        // Authenticated routes
        <>
          <Stack.Screen name="HomeScreen" options={{ gestureEnabled: false }} />
          <Stack.Screen name="MoodLog" />
          <Stack.Screen name="Summary" />
          <Stack.Screen name="Questionnaire" />
          <Stack.Screen name="Settings" />
          <Stack.Screen name="Chat" />
        </>
      ) : (
        // Unauthenticated routes
        <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
      )}
    </Stack>
  );
}

export default function AppLayout() {
  return (
    <AuthProvider>
      <RootLayout />
    </AuthProvider>
  );
}
