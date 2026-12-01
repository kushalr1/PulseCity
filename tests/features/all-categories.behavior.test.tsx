import { jest, test, expect } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import AllCategoriesScreen from '@/features/places/presentation/all-categories-screen';
import { AppBootstrapProvider } from '@/providers/app-bootstrap-provider';
import { PlacesProvider } from '@/providers/places-provider';
import { mockPlaces } from '@/data/mock-place-repository';
import { rankPlaces } from '@/features/places/application/explore-search';
import { homeEvents } from '@/features/home/domain/home-events';

jest.mock('expo-router', () => ({ router: { back: jest.fn(), push: jest.fn() } }));

test('All categories shows ordered groups and counts from supplied place records', async () => {
  await render(<SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, right: 0, bottom: 34, left: 0 } }}>
    <AppBootstrapProvider><PlacesProvider><AllCategoriesScreen onBack={jest.fn()} onCategoryPress={jest.fn()} /></PlacesProvider></AppBootstrapProvider>
  </SafeAreaProvider>);

  expect(await screen.findByText('All categories')).toBeTruthy();
  const everyday = screen.getByText('EVERYDAY');
  const food = screen.getByText('FOOD & DRINK');
  const active = screen.getByText('ACTIVE & OUTDOORS');
  const goingOut = screen.getByText('GOING OUT');
  expect(everyday).toBeTruthy();
  expect(food).toBeTruthy();
  expect(active).toBeTruthy();
  expect(goingOut).toBeTruthy();
  expect(screen.getByText('Pharmacy')).toBeTruthy();
  expect(screen.getAllByText('3 in demo').length).toBeGreaterThan(0);
  expect(screen.getByText('Clubs')).toBeTruthy();
  expect(screen.getAllByText('1 in demo').length).toBeGreaterThan(0);
  expect(screen.queryByText(/hospitals.*arrive with the places data provider/i)).toBeNull();
});

test('All categories back and Clubs actions call the expected destinations', async () => {
  const onBack = jest.fn();
  const onCategoryPress = jest.fn();
  await render(<AppBootstrapProvider><PlacesProvider><AllCategoriesScreen onBack={onBack} onCategoryPress={onCategoryPress} /></PlacesProvider></AppBootstrapProvider>);

  await waitFor(() => expect(screen.getByRole('button', { name: 'Clubs' })).toBeTruthy());
  fireEvent.press(screen.getByRole('button', { name: 'Clubs' }));
  expect(onCategoryPress).toHaveBeenCalledWith('club');
  fireEvent.press(screen.getByRole('button', { name: 'Back to Home' }));
  expect(onBack).toHaveBeenCalledTimes(1);
});

test('Clubs is the single supplied Low Tide demo record and all approved aliases resolve it', () => {
  const clubs = mockPlaces.filter((place) => place.category === 'club');
  expect(clubs).toHaveLength(1);
  expect(clubs[0]).toMatchObject({
    id: 'low-tide',
    name: 'Low Tide Listening Room',
    category: 'club',
    neighborhood: 'Cyber City',
    city: 'Gurugram',
    latitude: 28.499,
    longitude: 77.093,
    kind: 'demo',
    moods: ['social', 'chill'],
    description: 'A low-lit listening bar with vinyl sets and conversation-level volume.',
    highlights: ['Date night', 'Music'],
    vibe: ['Moody', 'Intimate'],
    address: 'Demo address · Cyber City',
    priceLevel: 3,
    tags: ['metro'],
  });
  for (const alias of ['club', 'clubs', 'bar', 'bars', 'nightlife', 'live music']) {
    expect(rankPlaces(alias, mockPlaces).map(({ id }) => id)).toEqual(['low-tide']);
  }
  expect(homeEvents.find(({ id }) => id === 'acoustic')?.venuePlaceId).toBe('low-tide');
});
