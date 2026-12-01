# Design — Task 9: Events, notifications, Profile, demo sign-in

## Intent

Give guests and demo-signed-in users working Events, Notifications, and Profile screens. Keep all content local and honest. Existing PulseCity visual language, bottom tabs, local saved state, and event illustrations remain the foundation. No backend, real authentication, password form, JWT, or server push is part of this design.

## Approaches

1. Replace the Events and Profile placeholders, add Notifications and demo sign-in routes, and extend the existing bootstrap store. **Chosen:** fits current feature-based Expo architecture and preserves one local source of truth for theme, session, places, and event saves.
2. Put event/profile state in separate screen-local storage. Rejected because saves and session would disagree across Home, Saved, Events, and Profile.
3. Add server-backed accounts now. Out of scope per owner decision; requires a separate backend/auth design and approval.

## Screens and navigation

### Events tab — Upcoming

```text
┌──────────────────────────────┐
│ Events                 Demo  │
│ Gurugram events              │
│ [Upcoming] [Past]            │
│ [All] [Music] [Workshop] ... │
│ [All dates] [Today] [This week]
│                              │
│ ┌──────────────────────────┐ │
│ │ [event illustration]  ▣  │ │
│ │ MUSIC · DEMO              │ │
│ │ Acoustic Evenings         │ │
│ │ Thu, 26 Nov · 8:00 PM     │ │
│ │ Low Tide Listening Room   │ │
│ │ [Remind me]               │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

- Available to guests; Events remains a bottom tab. Use current Gurugram demo records and `assets/illustrations/events/city/` via the static illustration registry.
- Segmented Upcoming/Past control partitions by event start. Category and date chips filter only available metadata. No mood or price filter.
- Cards show category plus `DEMO`, title, supplied date/time, venue, illustration, bookmark save state, and reminder action. No rating, price, hours, “open now”, availability, travel time, or event-change status.
- `Remind me` is enabled only for a saved upcoming event. Unsaved event action offers Save first; it does not request OS permission until the explicit reminder action.
- Past saved events appear under Past and remain saved. Their reminder is cancelled.

### Events tab — Past and empty states

```text
Events
[Upcoming] [Past]
Past events
[event card]  Saved · reminder ended
```

- Empty Upcoming: title `No upcoming events`; message `Try another category or date.`
- Empty Past: title `No past saved events`; message `Saved events will appear here after they happen.`
- Empty filter: title `No events match`; message `Try another category or date.` Keep filters visible so user can recover.
- Missing saved record: cached title and date/venue, label `No longer available`, action `Remove`. Never silently discard it.

### Notifications — Home bell route

```text
Notifications
[Updates] [For you]

Updates
┌──────────────────────────────┐
│ Event reminder · DEMO         │
│ Acoustic Evenings             │
│ Reminder scheduled · Thu 8 PM  │
└──────────────────────────────┘
```

- Home bell opens `/notifications`. A visible unread dot appears on the bell while unread inbox items exist.
- Updates contains only the user's genuine local event reminders and their local status. Opening an unread item marks it read. No fabricated event changes or cancellations.
- Empty Updates: `No updates yet` / `Reminders for saved events will show up here.`
- For you starts off. Show explanatory copy `Optional suggestions based on categories you choose.` Provide category checkboxes from existing event categories and a separate opt-in switch. Require at least one category before enabling. Turning it off does not affect Updates.
- For you suggestions are in-app demo suggestions derived from selected categories, not learned personalization and not server push. Label each `DEMO SUGGESTION`.
- Empty For you while off: `For you is off` / `Choose categories and turn it on to see demo suggestions.` Empty matching set: `No suggestions for these categories yet.`
- No OS permission prompt occurs on opening Notifications or enabling in-app For you.

### Profile tab

```text
Profile
Guest · browsing freely
[Continue as demo user]

Appearance
City World                         >

Notifications
Reminder permission status         >
For you preferences                >

Saved
Places                         4  >
Events                         2  >
```

- Demo session state changes heading to `Demo user · this device`; expose `Sign out`.
- Appearance opens the existing Appearance choices. Theme remains look-only.
- Notification settings opens the Notifications route at For you preferences; show OS reminder permission status separately from For you opt-in.
- Saved summary opens existing Saved screen, extended with saved events. Keep place saves and event saves distinct.
- Sign-out confirmation: title `Sign out of demo mode?`; body `Your saved places and events stay on this device.` Actions `Keep browsing` and `Sign out`.
- Guest sign-in failure is not applicable; session persistence failure follows app storage failure state and must not claim sign-in persisted.

### Demo sign-in route

```text
‹ Back
Demo sign-in
Try the signed-in PulseCity experience.
No account is created. No credentials are requested or sent.
[Continue as demo user]
```

- Open from guest Profile. Button creates the local `demo-signed-in` session, persists it using existing bootstrap storage, then returns to Profile.
- Do not show email/password fields, collect credentials, or send network requests. Browsing remains available before and after sign-in.
- If local storage write fails, show `Demo mode is active for this session, but could not be saved on this device.` Do not claim persistence.

## States and behavior

| Surface | Loading | Success | Empty | Error / unavailable |
|---|---|---|---|---|
| Events | Existing bootstrap readiness; skeleton only if list calculation is delayed | Upcoming/Past cards and filters | Context-specific copy above | Malformed event records excluded; no invented replacement data |
| Save | Button has accessible busy state while local write is pending | Filled bookmark and saved summary update | N/A | `Could not save this event. Try again.` Keep list usable |
| Reminder | Button announces scheduling in progress | `Reminder scheduled` local status | N/A | Permission denied: `Notifications are off. Allow them in Settings to get event reminders.` Schedule failure: `Could not schedule reminder. Try again.` Save remains intact |
| Notifications | Load stored preferences and reminder IDs after bootstrap | Separate Updates / For you | Context-specific copy above | Permission status unavailable is shown as `Status unavailable`; no false enabled state |
| Profile | Bootstrap loading | Guest or demo-signed-in profile | Zero saves shown as `No saved places yet` / `No saved events yet` | Storage failure uses existing safe-default behavior; do not claim persistence |
| Demo sign-in | Button busy while session update occurs | Demo user state and return to Profile | N/A | Storage write failure message above |

Event saves, cached event identity, theme, selected area, and demo session use the existing versioned bootstrap store. Extend the schema with a backward-compatible migration; preserve the 1.5-second startup fallback and late-hydration merge. Persist reminder identifiers only to cancel schedules. OS permission is queried when needed and is never inferred from the For you preference.

## Reuse and visual rules

- Use `AppScreen`, `AppText`, `SectionHeading`, `Eyebrow`, `EmptyState`, `designTokens`, and existing tab bar. Use current `colors` compatibility palette where existing feature screens use it; do not invent a second design system.
- Reuse Home event illustration mapping and event records in `src/features/home/domain/home-events.ts`; use event artwork from `assets/illustrations/events/city/`.
- Use bookmark symbols and the shared save-state behavior; no heart icons for event saves.
- Match approved PulseCity surface/card radius and spacing; keep light canvas for Events/Profile, with dark event artwork/card treatment where it matches Home event cards. Every screen observes safe areas and bottom tab inset.
- Use bundled Inter Tight for body/control text and Syne for display headings through `AppText`. Inputs, if any are introduced later, must be at least 16 pt. Every touch control is at least 44×44 pt.

## Focus order and accessibility

- Events: screen heading, Upcoming/Past, date filter, category filters, event cards in visual order, save button, reminder button.
- Notifications: title, Updates/For you tabs, unread items or opt-in controls, category choices, suggestion rows.
- Profile: session state, sign-in/sign-out, Appearance, Notifications, Saved Places, Saved Events.
- Demo sign-in: Back, heading, disclosure, Continue as demo user.
- Use button, tab, radio/checkbox, and switch roles; expose selected/checked/disabled/busy state. Announce unread count in bell label. Keep text contrast and Dynamic Type readable without clipping.

## Mobile and platform behavior

- Use Expo Router native stack for Notifications and demo sign-in; preserve bottom tabs beneath Events/Profile.
- Request iOS/Android notification permission only after selecting `Remind me` for a saved upcoming event. Explain denial and offer platform settings route where supported. Never ask on launch, save, tab navigation, or For you opt-in.
- Permission denial, scheduler rejection, airplane mode, or unsupported delivery must not block browsing or saving. Local reminders are device-local; no sync across devices.
- iOS 16e simulator is current visual acceptance target. Native permission denial and actual delivery are manual iOS checks. Keep implementation cross-platform; Android visual acceptance is deferred.

## API contract

N/A: No backend or network API is approved in Task 9. Real authentication, JWT, credential storage, server sync, event ingestion, and server push are deferred.

## Design notes per AC

- AC-1–2: Events Upcoming/Past views, category/date filters, honest empty states, Gurugram demo labels and event illustrations.
- AC-3–5: Event card bookmark, Saved event section, cached identity and unavailable remove state.
- AC-6–8: Continue as demo user, persistent local session, sign-out confirmation, Profile controls and saved summary.
- AC-9–10: Home bell/unread dot, Notifications tabs, explicit For you categories and independent opt-in.
- AC-11–13: Reminder action is sole permission trigger; denial/scheduling errors preserve saves and browsing.
- AC-14: Appearance setting changes visual theme only.
- AC-15: 44 pt controls, 16 pt inputs if present, accessible state, pure event/storage/permission logic tests.
- TC-13 and TC-26: Manual iPhone notification denial and delivery checks; remaining cases automated or simulator build/run.
