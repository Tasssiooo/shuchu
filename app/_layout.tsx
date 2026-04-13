import { useFont } from "@shopify/react-native-skia";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [isAtlasRendered, setIsAtlasRendered] = useState(false);

  const tiny5Font = useFont(
    require("@/assets/fonts/tiny5/ttf/tiny5-latin-ext-400-normal.ttf"),
    16,
  );

  const isAppReady = tiny5Font !== null && isAtlasRendered;

  useEffect(() => {
    if (tiny5Font && !isAtlasRendered) {
      requestAnimationFrame(async () => {
        setIsAtlasRendered(true);
      });
    }
  }, [tiny5Font, isAtlasRendered]);

  useEffect(() => {
    if (isAppReady) SplashScreen.hideAsync();
  }, [isAppReady]);

  return (
    <GestureHandlerRootView style={styles.container}>
      <Stack screenOptions={{ headerShown: false }} />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#D9DAB0",
  },
});
