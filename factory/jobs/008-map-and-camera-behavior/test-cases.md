| ID | Perspective | Criterion | Case | Expected | Method |
|---|---|---|---|---|---|
| TC-1 | Unit | AC-7 | Fit representative supported radius using deterministic radius-fit rule. | Result follows documented rule and remains within 10–16. | Automated pure zoom test |
| TC-2 | Unit | AC-7 | Radius rule yields zoom below 10. | Returned zoom is 10. | Automated pure zoom test |
| TC-3 | Unit | AC-7 | Radius rule yields zoom above 16. | Returned zoom is 16. | Automated pure zoom test |
| TC-4 | Unit | AC-7 | Radius rule yields exactly 10 or 16. | Boundary value is preserved. | Automated pure zoom test |
| TC-5 | Unit | AC-7 | Compare fit zoom for a smaller radius and a larger radius. | Smaller radius does not produce a lower zoom than larger radius. | Automated pure zoom test |
| TC-6 | Unit | AC-7 | Request Open in Map zoom for a landmark. | Returns 16. | Automated pure zoom test |
| TC-7 | Unit | AC-7 | Request Open in Map zoom for an area. | Returns 14. | Automated pure zoom test |
| TC-8 | Unit | AC-7 | Call zoom helpers repeatedly with same inputs. | Output stays identical; no camera, global, or mutable state changes. | Automated pure zoom test |
| TC-9 | Platform | AC-1 | Open Map on physical iPhone in Gurugram. | OSM tiles render; visible attribution remains legible above map content. | Manual iPhone acceptance |
| TC-10 | Functional | AC-3, AC-4 | Pan away from Sector 29 on physical iPhone. | Camera stays at user-selected location; “Search this area” appears only after user pan. | Manual iPhone acceptance |
| TC-11 | Functional | AC-4 | Change categories without panning on physical iPhone. | Camera does not move; “Search this area” does not appear solely from category changes. | Manual iPhone acceptance |
| TC-12 | Gesture | AC-6 | Pinch in and out on physical iPhone. | Pinch remains enabled; map does not remount; camera does not jump during gestures. | Manual iPhone acceptance |
| TC-13 | Navigation | AC-5 | Switch to another tab and return on physical iPhone. | Camera position and zoom persist. | Manual iPhone acceptance |
| TC-14 | Gesture | AC-6 | Drag and use controls around the sheet on physical iPhone. | Map pan/pinch remain available where sheet is not actively targeted; sheet does not intercept map gestures unexpectedly. | Manual iPhone acceptance |
| TC-15 | Data integrity | AC-2 | Inspect Gurugram markers on physical iPhone. | Only valid demo listings appear under real/fictional rules; no hospital pins appear. | Manual iPhone acceptance |
| TC-16 | Functional | AC-7 | Open a real landmark in Map, then open an area on physical iPhone. | Landmark uses zoom 16; area uses zoom 14. | Manual iPhone acceptance |
| TC-17 | Integration | AC-8 | Start directions for a real landmark on physical iPhone. | Apple Maps opens using supplied `directionsQuery`. | Manual iPhone acceptance |
| TC-18 | Data integrity | AC-8 | Open a fictional listing on physical iPhone. | No-real-address message appears; no real-world directions handoff occurs. | Manual iPhone acceptance |

Implementation must choose and document the deterministic radius-to-zoom mapping before encoding representative expected values. Do not invent coordinates or bake fixture coordinates into these tests.

Run `npm test` and `npx tsc --noEmit` after implementation.

## Deferred Android follow-up

Verify Android OSM tiles and attribution, gestures, camera persistence, sheet interaction, markers, and Google Maps directions handoff when available. These checks are deferred and do not block this job; keep all ten manual acceptance cases above focused on iPhone.
