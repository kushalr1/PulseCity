import type { Region } from 'react-native-maps';

let savedRegion: Region | null = null;

export function getSavedMapRegion() {
  return savedRegion;
}

export function saveMapRegion(region: Region) {
  savedRegion = region;
}

export function regionForZoom(latitude: number, longitude: number, zoom: number): Region {
  const longitudeDelta = 360 / (2 ** zoom);
  return {
    latitude,
    longitude,
    latitudeDelta: longitudeDelta,
    longitudeDelta,
  };
}
