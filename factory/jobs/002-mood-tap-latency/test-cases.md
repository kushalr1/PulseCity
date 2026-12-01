| ID | Perspective | Criterion | Case | Expected | Method |
|---|---|---|---|---|---|
| TC-1 | Functional | AC-1 | Bug repro: prod bundle (`--no-dev --minify`), release chill→social chip, 60 fps recording 06-mood-tap-latency-prod.mp4; also dev build | First changed frame ≤ 2 frames after release; both numbers reported | MANUAL (orchestrator recording) |
| TC-2 | Functional | AC-2 | Press social chip; inspect mock calls | runOnUI/withTiming(1, 800, inOut cubic) called synchronously inside onPress, before React re-render | Jest behavior |
| TC-3 | Functional | AC-3 | Sweep chill→social→nature→active→foodie→explore | Slot count constant; no slot unmount/remount (same instances/testIDs) | Jest behavior |
| TC-4 | Negative | AC-4 | onPressIn only, and drag across chips without release | Mood unchanged, no animation started | Jest behavior |
| TC-5 | Edge | AC-5 | Retarget at e=0.5 (A→B) to C, and 3 rapid taps | Weights at retarget frame equal pre-retarget weights; final mood = last tapped; weights sum continuous | Jest unit (retargetWeights / slot helpers) |
| TC-6 | Edge | AC-5 | Incoming slot source not yet matching target | Slot weight stays 0 until its mood matches (no stale mood shown) | Jest unit |
| TC-7 | Functional | AC-6 | During fade and after retarget | Base opacity progress and light progress equal at every sampled step | Jest behavior |
| TC-8 | Edge | AC-7 | Reduced motion on; theme city→winter after mood change | Duration 0, settles instantly; winter shows selected mood settled | Jest behavior |
| TC-9 | Regression | AC-8 | `npm test`, `npx tsc --noEmit`, `npm run lint` incl. scene-focus-pause and city-world tests | All pass (known node --test failures excepted) | Command |
| TC-10 | Regression | AC-8 | Visual: prod bundle mood change mid-fade retarget | No flash/jump in recording | MANUAL (orchestrator recording) |
| N/A | Security | — | No auth/data/network change | — | — |
| N/A | Accessibility | — | Chip semantics unchanged (covered by TC-4) | — | — |

Total: 10 cases
