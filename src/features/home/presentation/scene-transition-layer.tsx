import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

type Props = {
  children: (opacity: SharedValue<number>) => ReactNode;
  opacity: SharedValue<number>;
  applyOpacity?: boolean;
  testID?: string;
};

export function SceneTransitionLayer({ children, opacity, applyOpacity = true, testID }: Props) {
  const style = useAnimatedStyle(() => ({ opacity: applyOpacity ? opacity.value : 1 }));
  return <Animated.View testID={testID} pointerEvents="box-none" style={[StyleSheet.absoluteFill, style]}>{children(opacity)}</Animated.View>;
}
