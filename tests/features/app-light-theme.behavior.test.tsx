import { describe, expect, test } from '@jest/globals';
import { Colors, colors } from '@/constants/theme';
import { designTokens } from '@/shared/design-system/tokens';
import { statusBarStyleForFocusedRoute } from '@/shared/design-system/status-bar';
import { mapAppearance } from '@/features/map/application/map-appearance';

describe('app-wide light theme compatibility palette', () => {
  test('legacy screen colors resolve to the approved light surfaces and ink', () => {
    expect(colors.background).toBe(designTokens.color.canvas);
    expect(colors.surface).toBe(designTokens.color.surface);
    expect(colors.text).toBe(designTokens.color.ink);
    expect(colors.textMuted).toBe(designTokens.color.textMuted);
  });

  test('system dark appearance does not switch app routes back to dark surfaces', () => {
    expect(Colors.dark.background).toBe(Colors.light.background);
    expect(Colors.dark.backgroundElement).toBe(Colors.light.backgroundElement);
    expect(Colors.dark.text).toBe(Colors.light.text);
  });

  test('Home and City World use white icons only while focused; Explore stays dark', () => {
    expect(statusBarStyleForFocusedRoute('artwork', true)).toBe('light');
    expect(statusBarStyleForFocusedRoute('artwork', false)).toBeNull();
    expect(statusBarStyleForFocusedRoute('light-page', true)).toBe('dark');
  });

  test('Map requests a light native base and retains a light failure canvas', () => {
    expect(mapAppearance.userInterfaceStyle).toBe('light');
    expect(mapAppearance.canvas).toBe(designTokens.color.canvas);
  });
});
