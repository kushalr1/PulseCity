# Requirements — Task 9: Events, notifications, Profile, demo auth

## Requirement summary

Replace the Events and Profile placeholders with usable demo experiences. Add demo-only sign-in and a Notifications inbox opened by the Home bell. Keep browsing available to guests. Persist the demo session and event saves locally; never transmit or store real credentials. Keep all event content honest and labelled as demo.

## Business objective

Let people browse Gurugram events, save events for later, manage local reminders and app preferences, and optionally use signed-in-only actions without requiring real account infrastructure.

## Actors and permissions

- Guest: browse Home, Explore, Map, Events, and saved content; may enter demo sign-in.
- Demo-signed-in user: same browse access plus profile identity and any existing signed-in-only actions. Session lasts until sign-out.
- OS notification service: grants or denies local notification permission after a user action that needs it.

## Preconditions

- App starts at Sector 29, Gurugram unless a saved area is selected.
- Event records are local demo records. No backend or real authentication service exists.
- Existing saved places remain local and must survive sign-out.

## Main flow

1. User opens Events tab, browses upcoming Gurugram demo events, applies event filters, and saves or unsaves an event.
2. User chooses a reminder for a saved event. App requests notification permission only at this point; on grant it schedules a local reminder, and on denial it explains that reminders are unavailable while leaving event browsing/saving usable.
3. User opens Profile as a guest or demo-signed-in user. Profile shows appearance, notification preferences, saved summary, and sign-in/sign-out actions appropriate to the session.
4. User enters demo sign-in through the provided demo flow. No credentials are sent or persisted. The demo session persists locally across app restarts until sign-out. Sign-out returns to guest and preserves saved places and events.
5. User taps Home bell to open Notifications. Updates contains local reminders for saved events. For you is off until the user opts in and chooses interest categories. Unread state is shown with a dot.

## Alternative and exception flows

- Notification permission denied/restricted: show an explanatory state and a settings route/action; do not block event saves or browsing.
- Notification permission unavailable: keep reminders unavailable and show an honest status.
- Event becomes past: move it out of upcoming lists/search; retain its saved record in a Past area and cancel its pending reminder.
- Saved event is no longer present in current demo data: preserve its cached identity and show “No longer available” with a remove action; do not silently delete it.
- No upcoming events match a filter: show an honest empty state, not unrelated events.
- User signs out: clear demo session only; retain place/event saves and preferences unless separately changed.
- There is no event-change backend: do not display fabricated cancellation or change notifications.

## Business rules and validations

- Event data must be Gurugram-only, clearly labelled Demo, and must not invent live status, ratings, travel times, or availability.
- Event list shows upcoming items by default. Past events never appear in search or upcoming lists.
- Saved events persist across restarts alongside saved places. Past saved events move to Past rather than disappearing; cancel their reminders.
- Updates and For you remain separate inbox categories. For you is opt-in and uses explicitly selected interest categories; do not claim personalization from learned behavior.
- Request OS notification permission only after an action requiring it. Never prompt at launch.
- Local reminders can be scheduled only for saved events. Do not imply event-change monitoring exists.
- Demo sign-in accepts no real credentials: use a clear “Continue as demo user” action or equivalent explicit demo-only flow. Do not send or store entered credentials.
- Sign-out returns to guest mode and does not erase saved places/events.
- Appearance is look-only; switching theme must not change event/place availability.
- Profile saved summary reflects persisted local saves.

## State transitions

- Session: `guest` ↔ `demo-signed-in`; sign-out always returns to `guest` and preserves saves.
- Event save: `unsaved` ↔ `saved`; saved events may transition to `past` or `unavailable` without silent removal.
- Reminder: `not-scheduled` → `permission-needed` → `scheduled`; denial/unavailability returns to an honest unscheduled state. Unsave, event past, or sign-out? Reminder cancellation depends on saved event semantics; see open questions.
- For you: `off` → `opt-in/categories-selected` → `on`; user can turn it off later.
- Notification read state: `unread` → `read`; unread dot clears when inbox items are read.

## Notifications and audit

- No backend audit trail is in scope. Store local notification preferences and reminder identifiers/metadata needed to cancel reminders safely.
- Updates inbox has only genuine local saved-event reminders and their delivery/status information. It must not invent event changes/cancellations.
- For you suggestions are off until explicit opt-in and category selection; display them separately from saved-event updates.
- Keep notification permission state distinct from the For you preference.

## Failure scenarios

- Local storage hydration/write fails: app still opens with safe defaults, logs the failure, and does not claim saves/session/preferences were persisted.
- Local notification scheduling fails: preserve event save, report reminder failure, and allow retry.
- Notification permission denied: no reminder is scheduled; provide a clear route to device settings where supported.
- Invalid or stale event data: exclude malformed records from event display and never fabricate replacement details.

## Acceptance criteria

- AC-1: Events tab lists upcoming Gurugram demo events using supplied illustrations and labels; no invented ratings, prices, hours, live changes, or travel times appear.
- AC-2: User can browse and filter upcoming events; empty results show an honest empty state, and past events are excluded from upcoming/search results.
- AC-3: User can save and unsave events; event saves persist across app restarts and appear in Profile/Saved summary.
- AC-4: Saved past events remain available in a Past section and their pending reminders are cancelled.
- AC-5: Missing saved events show “No longer available” with a remove action.
- AC-6: Demo sign-in is explicitly marked as demo; no real credentials are sent or stored, browsing remains available to guests, and demo session persists until sign-out.
- AC-7: Sign-out returns to guest mode and preserves saved places and events.
- AC-8: Profile exposes appearance, notification settings, saved summary, and correct guest/demo-signed-in actions.
- AC-9: Home bell opens Notifications inbox with separate Updates and For you tabs; unread state has a visible dot.
- AC-10: For you starts off, requires explicit opt-in and category selection, and can be turned off without affecting Updates.
- AC-11: OS notification permission is never requested at launch; it is requested only after a reminder or notification action needs it.
- AC-12: Local reminders are created only for saved events, can be cancelled, and are not represented as event-change monitoring.
- AC-13: Notification permission denial or scheduling failure leaves browse/save flows usable and shows an honest explanation.
- AC-14: Appearance/theme changes affect visual presentation only and do not alter event results.
- AC-15: All new screens and controls meet existing mobile input and tap-target rules and have automated tests for pure state/ranking/storage/permission logic.

## Assumptions and open questions

- Assumption: use existing supplied Gurugram demo event records and event/collection illustrations; add only clearly labelled demo records if current coverage is insufficient.
- Assumption: event filters are category and date/upcoming status, matching current event metadata. Mood does not filter Events.
- Assumption: “Continue as demo user” is the preferred sign-in flow; no email/password form is needed.
- Assumption: theme preference and For you opt-in/categories persist locally using the existing app storage approach.
- Assumption: selecting a reminder is the permission-triggering action; merely saving an event does not require an OS prompt.
- Assumption: saved event reminder is cancelled when the user unsaves that event; sign-out does not cancel reminders because saves persist.
- Open question: What reminder timing should the UI offer? Assumption: one reminder at the event start time, unless existing event UX or platform scheduling limits require an earlier default.
- Open question: Should Updates inbox mark an item read on open or require an explicit action? Assumption: opening the item marks it read.
- Open question: Which interest categories should For you offer? Assumption: use the existing event categories, with at least one selected before opt-in can be enabled.
- Open question: Should Events tab filters include price? Assumption: no price filter until trustworthy price fields and approved rules exist.

## Out of scope

- Real authentication, JWT, account backend, credential storage, or cross-device sync.
- Backend event ingestion, live event updates, cancellation monitoring, or server push notifications.
- Android-specific visual acceptance; current milestone acceptance is iPhone-only, while code remains cross-platform.
- New Home essentials tiles or changes to the approved eight-tile grid.
- Fabricated ratings, prices, hours, event changes, availability, or personalization claims.

## Risk hints

Auth and local notification permissions are present; auth remains demo-only. No database, backend, or credentials are in scope. Security review is recommended because session and notification state affect user expectations and permission handling.
