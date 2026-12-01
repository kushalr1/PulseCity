import { describe, expect, jest, test, beforeEach } from '@jest/globals';
import { render } from '@testing-library/react-native';

const mockCancel = jest.fn();
jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View },
    View,
    runOnUI: (callback: (...args: unknown[]) => unknown) => callback,
    runOnJS: (callback: (...args: unknown[]) => unknown) => callback,
    useAnimatedReaction: () => undefined,
    cancelAnimation: (...args: unknown[]) => mockCancel(...args),
    Easing: { linear: (value: number) => value, cubic: (value: number) => value, inOut: (value: number) => value },
    useAnimatedStyle: (factory: () => object) => factory(),
    useDerivedValue: (factory: () => unknown) => ({ value: factory() }),
    useReducedMotion: () => false,
    // Stable per call site so assertions can see writes across re-renders.
    useSharedValue: (value: unknown) => React.useRef({ value }).current,
    withRepeat: (animation: unknown) => ({ repeating: animation }),
    withTiming: (value: unknown) => ({ timingTo: value }),
  };
});
jest.mock('expo-image', () => ({ Image: Object.assign(require('react-native').Image, { prefetch: async () => true }) }));

import { CityScene } from '@/features/home/presentation/city-scene';
import { CityWorldMoodProvider } from '@/providers/city-world-mood-provider';
import { WinterCityScene } from '@/features/home/presentation/winter-city-scene';

describe('scene pause on blur', () => {
  beforeEach(() => { mockCancel.mockClear(); });

  test('winter scene cancels animation on blur, keeps position, and restarts on focus', async () => {
    const ui = (focused: boolean) => <WinterCityScene name="hero" active focused={focused} testID="w" />;
    const view = await render(ui(true));
    const cancelsBefore = mockCancel.mock.calls.length;
    const sharedValues = mockCancel.mock.calls.map((call) => call[0] as { value: unknown });
    expect(sharedValues.length).toBeGreaterThan(0);
    const camera = sharedValues[0];
    expect(camera.value).toHaveProperty('repeating');

    camera.value = 42; // simulate mid-flight position
    await view.rerender(ui(false));
    expect(mockCancel.mock.calls.length).toBeGreaterThan(cancelsBefore);
    expect(camera.value).toBe(42); // not reset to 0

    await view.rerender(ui(true));
    expect(camera.value).toHaveProperty('repeating'); // ambient animation restarted
  });

  test('city scene cancels animation on blur, keeps position, and restarts on focus', async () => {
    const ui = (focused: boolean) => <CityWorldMoodProvider><CityScene name="hero" active focused={focused} testID="c" theme="city" mood="chill" /></CityWorldMoodProvider>;
    const view = await render(ui(true));
    const camera = mockCancel.mock.calls.map((call) => call[0] as { value: unknown }).find((sv) => typeof sv.value === 'object' && sv.value !== null && 'repeating' in sv.value);
    expect(camera).toBeDefined();
    const cancelsBefore = mockCancel.mock.calls.length;

    camera!.value = 42;
    await view.rerender(ui(false));
    expect(mockCancel.mock.calls.length).toBeGreaterThan(cancelsBefore);
    expect(camera!.value).toBe(42);

    await view.rerender(ui(true));
    expect(camera!.value).toHaveProperty('repeating');
  });
});
