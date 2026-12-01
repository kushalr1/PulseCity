import { jest, test, expect } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

jest.mock('expo-router', () => ({ router: { back: jest.fn(), push: jest.fn() } }));
jest.mock('@/features/places/presentation/all-categories-screen', () => {
  const React = require('react');
  const { Pressable, Text, View } = require('react-native');
  return {
    __esModule: true,
    default: ({ onBack, onCategoryPress }: { onBack: () => void; onCategoryPress: (category: string) => void }) => React.createElement(
      View,
      null,
      React.createElement(Pressable, { accessibilityRole: 'button', accessibilityLabel: 'Clubs', onPress: () => onCategoryPress('club') }, React.createElement(Text, null, 'Clubs')),
      React.createElement(Pressable, { accessibilityRole: 'button', accessibilityLabel: 'Back to Home', onPress: onBack }, React.createElement(Text, null, 'Back')),
    ),
  };
});

import { router } from 'expo-router';
import AllCategoriesRoute from '@/app/all-categories';

test('root All categories route wires Clubs and Back to navigation', async () => {
  jest.mocked(router.back).mockClear();
  jest.mocked(router.push).mockClear();
  await render(<AllCategoriesRoute />);

  fireEvent.press(screen.getByRole('button', { name: 'Clubs' }));
  expect(router.push).toHaveBeenCalledWith({ pathname: '/(tabs)/explore', params: { category: 'club' } });
  fireEvent.press(screen.getByRole('button', { name: 'Back to Home' }));
  expect(router.back).toHaveBeenCalledTimes(1);
});
