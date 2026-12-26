import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { COLORS } from "@/theme";
import { Music } from "@/components/Music";
import { UpdatePrompt } from "@/components/UpdatePrompt";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.background },
          animation: "fade"
        }}
      />
      <UpdatePrompt />
      <Music />
    </>
  );
}
