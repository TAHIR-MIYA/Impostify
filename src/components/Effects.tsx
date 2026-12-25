import { ReactNode, useEffect, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming, ZoomIn } from "react-native-reanimated";
import { useGame } from "@/store/useGame";

const HUES = ["#7C4DFF", "#FF4F8B", "#FF9F43", "#3AA0FF", "#35C98B", "#FFD43B"];

export function Pop({ children }: { children: ReactNode }) {
  const on = useGame(s => s.animations);
  return <Animated.View entering={on ? ZoomIn.springify() : undefined}>{children}</Animated.View>;
}

function Piece({ index }: { index: number }) {
  const { width, height } = useWindowDimensions();
  const [left] = useState(() => Math.random() * width);
  const y = useSharedValue(-20);
  useEffect(() => {
    y.value = withDelay(index * 40, withTiming(height, { duration: 2200, easing: Easing.in(Easing.quad) }));
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }, { rotate: `${y.value * 2}deg` }] }));
  return <Animated.View style={[{ position: "absolute", left, width: 9, height: 15, backgroundColor: HUES[index % HUES.length] }, style]} />;
}

export function Confetti() {
  const on = useGame(s => s.animations);
  if (!on) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { zIndex: 5 }]}>
      {Array.from({ length: 36 }, (_, i) => <Piece key={i} index={i} />)}
    </View>
  );
}
