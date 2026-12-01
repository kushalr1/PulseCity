export type AppStatusBarStyle = 'light' | 'dark';

export type AppRouteTone = 'artwork' | 'light-page';

/** Only the focused route owns status-bar style; the root defaults to dark-content. */
export function statusBarStyleForFocusedRoute(routeTone: AppRouteTone, isFocused: boolean): AppStatusBarStyle | null {
  if (!isFocused) return null;
  return routeTone === 'artwork' ? 'light' : 'dark';
}
