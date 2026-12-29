import React from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Lab } from "./src/features/cuts/data/lab";
import { exportGuide } from "./src/features/cuts/data/export";
import { Store } from "./src/features/cuts/presentation/store";
import { Workshop } from "./src/features/cuts/presentation/Workshop";
const origin =
  process.env.EXPO_PUBLIC_MOBILELAB_URL ||
  (Platform.OS === "android"
    ? "http://10.0.2.2:4566"
    : "http://127.0.0.1:4566");
const store = new Store(new Lab(origin));
export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Workshop store={store} send={exportGuide} />
    </SafeAreaProvider>
  );
}
