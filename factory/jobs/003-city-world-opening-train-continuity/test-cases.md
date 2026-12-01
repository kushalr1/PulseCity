# Test cases — City World opening/train continuity

| ID | Perspective | Case | Expected | Mode |
|---|---|---|---|---|
| TC-1 | Unit | Transfer preview train phase into the opening full-scene handoff at several animation positions. | First full-scene train frame continues from the preview position without a phase reset/jump. | Automated |
| TC-2 | Unit | Resolve preview/full scene motion state when preload is already warm. | The handoff uses ready assets and retains a moving train. | Automated |
| TC-3 | Navigation | Open City World from Home. | Native slide-up route remains enabled; Home does not unmount/reset its scroll position. | Automated |
| TC-4 | Navigation | Close City World. | Native slide-down remains enabled and Home returns at its previous scroll position. | Automated |
| TC-5 | Regression | Run existing Home and City World mood-transition tests. | Shared mood selection and existing transition behavior remain green. | Automated |
| TC-6 | Visual | Record Home preview → City World on the iPhone 16e simulator and compare with approved recording. | Train visibly moves through slide; no dark/blank frame; timing and composition are close to reference. | Manual |
| TC-7 | Visual | Close City World in the same recording. | Slide-down completes and Home scroll position is preserved. | Manual |
| TC-8 | Repository | Run `npm test`, `npx tsc --noEmit`, and `npm run lint`. | All pass, or exact blockers/failures are recorded without claiming success. | Automated |
