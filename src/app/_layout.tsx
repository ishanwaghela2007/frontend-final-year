import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import React from "react";
import { useColorScheme } from "react-native";

import { AnimatedSplashOverlay } from "@/components/animated-icon";

import { KeyboardProvider } from "react-native-keyboard-controller";

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <KeyboardProvider>
      <AnimatedSplashOverlay />

      <Stack screenOptions={{ headerShown: false }}>
        {/* Normal screens */}
        <Stack.Screen name="index" />
        <Stack.Screen name="agreement" />
        <Stack.Screen name="login" />
        <Stack.Screen name="chat" options={{ presentation: "modal" }} />
        <Stack.Screen name="profile" options={{ presentation: "modal" }} />
        <Stack.Screen name="signup" options={{ presentation: "modal" }} />
        {/* Tabs group */}
        <Stack.Screen name="(protected)" />
      </Stack>
    </KeyboardProvider>
    </ThemeProvider>
  );
}
