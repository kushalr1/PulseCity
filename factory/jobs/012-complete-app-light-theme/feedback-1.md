# Feedback 1 — map canvas and status-bar contrast

Keep the round-1 shared light-token migration and all behavior/artwork preservation.

1. Map (`TC-05`) still renders a charcoal full-screen canvas despite light controls. Diagnose whether the underlying `MapView` base/tile layer is dark or missing, then ensure the actual map experience is light and readable under the app-wide light-theme requirement. Retain map interactions, markers, labels, and OSM tile source. If tiles fail to load, the fallback canvas must still be light.
2. Live iPhone 16e capture shows white status-bar time/system icons on light Explore and Low Tide detail backgrounds. Ensure every light route displays dark status-bar content, even when Home remains mounted with its dark-scene status bar. Keep white icons over Home and City World dark artwork.
3. Add/adjust regression coverage for status-bar ownership/focus and Map light fallback. Run focused tests plus npm test, typecheck, lint and Expo export. Record settled Map and light-route captures in Expo Go if available; no `npx expo run:ios`.
