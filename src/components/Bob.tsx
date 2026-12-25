import { useEffect } from "react";
import { Text } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from "react-native-reanimated";
import { useGame } from "@/store/useGame";

export function Bob({ emoji, index }: { emoji: string; index: number }) {
  const on = useGame(s => s.animations);
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = on ? withDelay(index * 160, withRepeat(withTiming(-12, { duration: 800 }), -1, true)) : 0;
  }, [on]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={style}><Text style={{ fontSize: 44 }}>{emoji}</Text></Animated.View>;
}
