| ID | Perspective | Criterion | Case | Expected | Method |
|---|---|---|---|---|---|
| TC-01 | Visual | AC-1 | Open Explore with no query. | Light canvas; approved title, location, actions, search, chips, popular searches and Collections match reference order and copy. | manual — iPhone 16e recording and still comparison |
| TC-02 | Visual | AC-2 | Search for a query with matching places. | Focused teal search; default-only sections hidden; white horizontal cards show supported fields and bookmark. | manual — iPhone 16e recording and still comparison |
| TC-03 | Search | AC-3 | Enter query, clear it, and tap a Popular searches chip. | Query updates results; clear returns to default; popular chip submits its label as query. | harness |
| TC-04 | Search/filter | AC-3 | Select category after a query, then open Explore with focus/category/query route parameters. | Category selection resets query; route parameters restore expected query/category/focus behavior. | harness |
| TC-05 | Navigation | AC-3/4 | Use Map and Surprise Me actions; open matching events and a place result. | Each action reaches existing destination; Events receives current query; place detail opens correct ID. | harness |
| TC-06 | Save | AC-5 | Toggle bookmark on an Explore result and revisit Saved. | Saved state updates and persists using existing provider behavior. | harness |
| TC-07 | Data honesty | AC-5/6 | Search verified hospital and ordinary demo places. | Hospital shows supplied area/address verification, no distance/map pin or invented image; other records only show supported demo fields. | harness |
| TC-08 | Regression | AC-7 | Render shared PlaceCard/category controls in Home or Saved and inspect non-Explore style. | Existing non-Explore card and chip appearance/behavior remains unchanged. | harness |
| TC-09 | Platform | AC-7 | Exercise Explore controls on available iOS and Android layout/test coverage. | No platform-specific crash or clipped primary controls; visual acceptance remains iPhone-only. | harness |
| TC-10 | Verification | AC-8 | Run required test, typecheck and lint commands. | All three commands pass; pre-existing unrelated failure, if any, is identified with evidence. | harness |
| TC-11 | Evidence | AC-8 | Save recordings of default and results states to `qa-recordings/`. | Both recordings exist and any still mismatch is listed in build report. | manual — simulator |
| TC-12 | Collection | AC-9 | Tap a collection containing existing `placeIds`. | Results contain only matching existing places; cards retain save and place-detail behavior. | harness |
| TC-13 | Collection/filter | AC-9/10 | Search or select a category while collection results are open, then use “Back to Explore”. | Filters narrow only selected collection places; back returns to default Explore with collection scope cleared. | harness |

Total: 13 cases
