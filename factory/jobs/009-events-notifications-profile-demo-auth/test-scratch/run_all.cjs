const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const repoRoot = path.resolve(__dirname, '../../../..');
const files = [
  'tests/features/events-selection.behavior.test.tsx',
  'tests/features/events-reminders.behavior.test.tsx',
  'tests/features/events-notifications-profile.behavior.test.tsx',
  'tests/features/explore-search.behavior.test.tsx',
  'tests/app-bootstrap.behavior.test.tsx',
  'tests/saved-state.behavior.test.tsx',
  'tests/features/home-screen.behavior.test.tsx',
  'factory/jobs/009-events-notifications-profile-demo-auth/test-scratch/task9-boundary.test.ts',
];
const jest = spawnSync('npm', ['test', '--', '--runInBand', '--watchman=false'], { cwd: repoRoot, encoding: 'utf8' });
const source = (name) => fs.readFileSync(path.join(repoRoot, name), 'utf8');
const events = source('src/features/events/presentation/events-screen.tsx');
const eventCard = source('src/features/events/presentation/event-list-card.tsx');
const selection = source('src/features/events/application/event-selection.ts');
const reminders = source('src/features/events/application/event-reminders.ts');
const notifications = source('src/features/events/presentation/notifications-screen.tsx');
const profile = source('src/features/profile/presentation/profile-screen.tsx');
const signin = source('src/features/profile/presentation/demo-sign-in-screen.tsx');
const saved = source('src/features/places/presentation/saved-screen.tsx');
const storage = source('src/features/storage/storage-schema.ts');
const explore = source('src/features/places/application/explore-search.ts');
const bootstrap = source('src/providers/app-bootstrap-provider.tsx');
const home = source('src/features/home/presentation/home-screen.tsx');
const routes = source('src/app/(tabs)/index.tsx') + source('src/app/(tabs)/events.tsx') + source('src/app/(tabs)/profile.tsx');

const suitePass = jest.status === 0;
const perItemRead = /onPress=\{\(\) => markReminderRead\(item\.eventId\)\}/.test(notifications);
const bulkReadOnMount = /eventReminders: reminders\.map\(\(item\) => \(\{ \.\.\.item, read: true \}\)\)/.test(notifications);
const checks = [
  ['TC-01', suitePass && /GURUGRAM · DEMO EVENTS/.test(events) && /DEMO/.test(eventCard) && /eventIllustrations\[event\.id\]/.test(eventCard), 'component test + labels/illustration source'],
  ['TC-02', suitePass && /includeUpcoming !== upcoming/.test(selection) && /isEventUpcoming\(event, now\)/.test(explore), 'event-selection + Explore search tests'],
  ['TC-03', suitePass && /version: 2/.test(storage) && /savedEvents/.test(bootstrap), 'save component + bootstrap persistence tests'],
  ['TC-04', suitePass && /return !event \|\| !isEventUpcoming\(event\)/.test(events) && /cancelEventReminder\(reminder\.notificationId\)/.test(events), 'selection/reminder tests + stale-event cancellation trace'],
  ['TC-05', suitePass && /No longer available/.test(events) && /Remove unavailable/.test(saved), 'unavailable saved-event source trace'],
  ['TC-06', suitePass && /Continue as demo user/.test(signin) && !/TextInput|fetch\(|axios/.test(signin), 'demo sign-in component + persisted session source'],
  ['TC-07', suitePass && /updateState\(\{ demoSignedIn: false \}\)/.test(profile) && !/savedEvents: \[\]|savedPlaces: \[\]/.test(profile), 'sign-out preserves saved state source trace'],
  ['TC-08', suitePass && /Appearance/.test(profile) && /Notifications/.test(profile) && /savedEvents.length/.test(profile), 'Profile component test + settings source trace'],
  ['TC-09', suitePass && perItemRead && !bulkReadOnMount, 'per-reminder read action + Notifications component test'],
  ['TC-10', suitePass && /Choose at least one category/.test(notifications) && /forYouEnabled: nextCategories.length === 0 \? false/.test(notifications), 'For you component test'],
  ['TC-11', suitePass && /requestPermission: async/.test(reminders) && /scheduleEventReminder\(event, savedIds\)/.test(events), 'permission adapter test + reminder action source trace'],
  ['TC-12', suitePass && /isReminderEligible/.test(reminders) && /cancelEventReminder/.test(events) && /Reminder scheduled for the event start/.test(events), 'reminder eligibility/scheduler tests + cancellation trace'],
  ['TC-13', null, 'MANUAL: deny iOS notification permission and verify browse/save remain usable'],
  ['TC-14', suitePass && /updateState\(\{ theme: value \}\)/.test(profile) && !/theme.*selectEvents|selectEvents.*theme/.test(profile), 'theme is a separate stored field; no result coupling in Profile'],
  ['TC-15', suitePass, 'event, reminder, storage, and preference unit/component suites'],
  ['TC-16', suitePass, 'scratch boundary test: before/equal/after event start'],
  ['TC-17', suitePass, 'scratch invalid-date/category test + selection component tests'],
  ['TC-18', suitePass && /migrationNeededRef/.test(bootstrap) && /pendingPatchRef/.test(bootstrap), 'bootstrap failure/timeout/late-hydration tests'],
  ['TC-19', suitePass && /permission-denied/.test(reminders) && /Could not schedule reminder/.test(events), 'adapter denial/failure test + user-facing retry trace'],
  ['TC-20', null, 'MANUAL: iPhone 16e visual layout, font sizes, target sizes, and empty/error screens'],
  ['TC-21', suitePass && !/TextInput|fetch\(|axios|SecureStore/.test(signin) && /Nothing is sent/.test(signin), 'no-credentials component test + demo-only source trace'],
  ['TC-22', null, 'MANUAL: enable airplane mode, save place/event, restart, sign out, and verify local saves remain available'],
  ['TC-23', suitePass && /LOCAL REMINDER/.test(notifications) && /DEMO/.test(eventCard) && /GURUGRAM · DEMO EVENTS/.test(events), 'event/inbox labels source trace'],
  ['TC-24', suitePass, 'full npm test suite passed'],
  ['TC-25', suitePass && /hydrationTimeoutMs/.test(bootstrap), 'app-bootstrap timeout/failure/race tests'],
  ['TC-26', null, 'MANUAL: grant iOS permission and verify scheduled notification delivery'],
];

if (jest.status !== 0) process.stderr.write(jest.stdout + jest.stderr);
for (const [id, passed, evidence] of checks) {
  const status = passed === null ? 'MANUAL' : passed ? 'PASS' : 'FAIL';
  process.stdout.write(`${id} ${status} ${evidence}\n`);
}
process.exit(jest.status === 0 && checks.every(([, result]) => result !== false) ? 0 : 1);
