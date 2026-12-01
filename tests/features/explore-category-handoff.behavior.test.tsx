import { describe, expect, jest, test } from '@jest/globals';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useReducer } from 'react';
import { Pressable, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

let mockRouteParams: { category?: string; focus?: string; entry?: string; query?: string } = {};
jest.mock('expo-router', () => ({ useLocalSearchParams: () => mockRouteParams }));
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import ExploreScreen from '@/features/places/presentation/explore-screen';
import { AppBootstrapProvider } from '@/providers/app-bootstrap-provider';
import { PlacesProvider } from '@/providers/places-provider';

async function renderExplore(onEventsPress?: (query: string) => void, onMapPress?: (query: string) => void, onSurprisePress?: () => void) {
  return render(
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, right: 0, bottom: 34, left: 0 } }}>
      <AppBootstrapProvider>
        <PlacesProvider>
      <ExploreRouteHarness onEventsPress={onEventsPress} onMapPress={onMapPress} onSurprisePress={onSurprisePress} />
        </PlacesProvider>
      </AppBootstrapProvider>
    </SafeAreaProvider>,
  );
}

function ExploreRouteHarness({ onEventsPress = jest.fn(), onMapPress = jest.fn(), onSurprisePress = jest.fn() }: { onEventsPress?: (query: string) => void; onMapPress?: (query: string) => void; onSurprisePress?: () => void }) {
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  return (
    <View>
      <Pressable accessibilityRole="button" accessibilityLabel="Open Parks shortcut" onPress={() => { mockRouteParams = { category: 'Parks' }; refresh(); }} />
      <ExploreScreen onPlacePress={jest.fn()} onEventsPress={onEventsPress} onMapPress={onMapPress} onSurprisePress={onSurprisePress} />
    </View>
  );
}

describe('Home category handoff to Explore', () => {
  test('renders approved light Explore default with header actions, popular searches, and collections', async () => {
    mockRouteParams = {};
    await renderExplore();

    expect(screen.getByRole('header', { name: 'Explore' })).toBeTruthy();
    expect(screen.getByText('Near Sector 29')).toBeTruthy();
    expect(screen.getByPlaceholderText('Pharmacy, kirana, coffee, salon...')).toBeTruthy();
    expect(screen.getByText('POPULAR SEARCHES')).toBeTruthy();
    expect(screen.getByText('pharmacy near me')).toBeTruthy();
    expect(screen.getByText('NEW IN TOWN STARTER PACK')).toBeTruthy();
    expect(screen.getByText('Demo data')).toBeTruthy();
    expect(screen.queryByText('Explore your city.')).toBeNull();
    expect(screen.queryByText(/Gurugram listings/)).toBeNull();
    expect(screen.queryByText(/\d+ PLACES/)).toBeNull();
  });

  test('header actions reach existing Map and Surprise Me handlers', async () => {
    const onMapPress = jest.fn();
    const onSurprisePress = jest.fn();
    mockRouteParams = { query: 'coffee' };
    await renderExplore(undefined, onMapPress, onSurprisePress);

    await fireEvent.press(screen.getByRole('button', { name: 'Open Map' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Surprise Me' }));
    expect(onMapPress).toHaveBeenCalledWith('coffee');
    expect(onSurprisePress).toHaveBeenCalledTimes(1);
  });

  test('popular search switches to results and clear returns to default sections', async () => {
    mockRouteParams = {};
    await renderExplore();

    await fireEvent.press(screen.getByRole('button', { name: 'pharmacy near me' }));
    expect(await screen.findByText('Kavach Pharmacy')).toBeTruthy();
    expect(screen.queryByText('POPULAR SEARCHES')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getByText('POPULAR SEARCHES')).toBeTruthy();
    expect(screen.queryByText('Kavach Pharmacy')).toBeNull();
  });

  test('opening a collection shows only its curated places and returns to default Explore', async () => {
    mockRouteParams = {};
    await renderExplore();

    await fireEvent.press(screen.getByRole('button', { name: 'NEW IN TOWN STARTER PACK' }));
    expect(await screen.findByText('Galleria Market')).toBeTruthy();
    expect(screen.getByText('Leisure Valley Park')).toBeTruthy();
    expect(screen.getByText('DLF CyberHub')).toBeTruthy();
    expect(screen.getByText('Sadar Bazaar')).toBeTruthy();
    expect(screen.queryByText('Kavach Pharmacy')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Back to Explore' }));
    expect(screen.getByText('POPULAR SEARCHES')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Back to Explore' })).toBeNull();
  });

  test('category filter narrows results to places in selected collection', async () => {
    mockRouteParams = {};
    await renderExplore();

    await fireEvent.press(screen.getByRole('button', { name: 'NEW IN TOWN STARTER PACK' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Markets' }));
    expect(await screen.findByText('Galleria Market')).toBeTruthy();
    expect(screen.getByText('Sadar Bazaar')).toBeTruthy();
    expect(screen.queryByText('Leisure Valley Park')).toBeNull();
    expect(screen.queryByText('DLF CyberHub')).toBeNull();
    expect(screen.queryByText('Kavach Pharmacy')).toBeNull();
  });

  test('selecting a category from a collection clears the collection before filtering', async () => {
    mockRouteParams = {};
    await renderExplore();

    await fireEvent.press(screen.getByRole('button', { name: 'SLOW TABLES, LONG CHATS' }));
    expect(await screen.findByText('Second Draft Coffee')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Clubs' }));

    expect(await screen.findByText('Low Tide Listening Room')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Back to Explore' })).toBeNull();
    expect(screen.queryByText('Second Draft Coffee')).toBeNull();
  });

  test('updates selected category when Home opens another shortcut after Explore is mounted', async () => {
    mockRouteParams = { category: 'Pharmacy' };
    await renderExplore();

    await waitFor(() => expect(screen.getByRole('button', { name: 'Pharmacy' }).props.accessibilityState.selected).toBe(true));
    expect(await screen.findByText('Kavach Pharmacy')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Open Parks shortcut' }));

    await waitFor(() => expect(screen.getByRole('button', { name: 'Parks' }).props.accessibilityState.selected).toBe(true));
    expect(await screen.findByText('Leisure Valley Park')).toBeTruthy();
    expect(screen.queryByText('Kavach Pharmacy')).toBeNull();
  });

  test('restores an incoming search query, shows matching events separately, and carries it to Events', async () => {
    const onEventsPress = jest.fn();
    mockRouteParams = { query: 'Acoustic', entry: 'event-search' };
    await renderExplore(onEventsPress);

    expect(await screen.findByText('Acoustic Evenings')).toBeTruthy();
    expect(screen.getByText('No places found')).toBeTruthy();
    expect(screen.getByText(/Thu|In 3 days|Today|Tomorrow/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'See all in Events' }));
    expect(onEventsPress).toHaveBeenCalledWith('Acoustic');
    expect(screen.queryByText('Open Mic Comedy Night')).toBeNull();
  });

  test('shows verified hospitals in Explore without Demo labels or invented distances', async () => {
    mockRouteParams = { category: 'Hospitals' };
    await renderExplore();

    expect(screen.getByRole('button', { name: 'Hospitals' }).props.accessibilityState.selected).toBe(true);
    expect(await screen.findByText('Medanta – The Medicity')).toBeTruthy();
    expect(screen.getAllByText('Real place · address verified 24 Nov 2026')).toHaveLength(6);
    expect(screen.queryByText('In an emergency, call 112.')).toBeNull();
    expect(screen.getAllByLabelText(/^Directions to /)).toHaveLength(6);
    expect(screen.queryByText(/\b\d+(?:\.\d+)?\s?km\b/i)).toBeNull();
    expect(screen.queryByText(/DEMO/)).toBeNull();
  });

  test('finds all supplied hospitals from the emergency search alias', async () => {
    mockRouteParams = { query: 'emergency', entry: 'hospital-search' };
    await renderExplore();

    expect(await screen.findByText('Civil Hospital, Sector 10 (Government)')).toBeTruthy();
    expect(screen.getAllByLabelText(/^Directions to /)).toHaveLength(6);
    expect(screen.queryByText('In an emergency, call 112.')).toBeNull();
  });

  test('shows no emergency copy on Clinics & Doctors, Diagnostic Labs, or Pet Clinics', async () => {
    for (const category of ['Clinics & Doctors', 'Diagnostic Labs', 'Pet Clinics']) {
      mockRouteParams = { category, entry: category };
      await renderExplore();
      expect(screen.queryByText(/emergency/i)).toBeNull();
      cleanup();
    }
  });
});
