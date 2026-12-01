| ID | Perspective | Criterion | Case | Expected | Method |
|---|---|---|---|---|---|
| TC-01 | Visual | AC-1, AC-8 | Open Events on iPhone 16e and compare its first viewport to approved still | Light title/action, location, subtitle, filters, note, Featured card, demo badge and tabs match; chip rails scroll without clipping | manual |
| TC-02 | Filter | AC-1, AC-2 | Select each date filter and representative event type; switch back to All | Event results update from current records; selected state follows prototype; no invented prices/details | harness |
| TC-03 | Save/reminder | AC-2 | Save an event and use its supported reminder action; open notifications | Saved state and reminder flow remain distinct and work through existing event flow | harness |
| TC-04 | Visual | AC-3, AC-8 | Open guest Profile and compare to approved still | Guest artwork/copy/actions, three count tiles, YOUR STUFF rows, badge and tabs match | manual |
| TC-05 | Profile behavior | AC-4 | Open guest sign-in, appearance, notifications, saved items; inspect counts after saves | Existing demo-only navigation/settings work; counts reflect provider state | harness |
| TC-06 | Navigation | AC-5 | Tap Home Everyday essentials “All”, then All categories back | All categories opens from Home; back returns to Home | harness |
| TC-07 | Content/data | AC-6, AC-10, AC-11 | Inspect all category groups, order, icons and counts | Approved order; Clubs before Malls/Things to do; exactly “1 in demo” from one Low Tide record; no unsupported provider note | harness |
| TC-08 | Handoff | AC-7, AC-9 | Select every displayed category, including health categories and Clubs | Explore opens with matching category; Clubs carries `club`; health rules and existing shortcuts remain intact | harness |
| TC-09 | Visual/responsive | AC-6, AC-8 | Record All categories top and scrolled on iPhone 16e; compile Android bundle | Two-column grid and Clubs icon/tint/card match source; no conflicting hospitals-upcoming footer; Android bundle succeeds | manual |
| TC-10 | Regression/data honesty | AC-2, AC-9, AC-10 | Run Explore/Home, saved, and event/profile regression suites | Existing flows/data honesty pass; no unrelated reminder regression introduced | harness |
| TC-11 | Search/data | AC-7, AC-11 | Search each supplied alias: club(s), bar(s), nightlife, live music | Clubs resolves to the single Low Tide demo place; other category results and health precedence remain intact | harness |
| TC-12 | References | AC-12 | Verify Acoustic Evenings, laptop-band, Surprise Me fun pool, and Tonight? share copy references | Each existing hook continues to use Low Tide/Clubs as specified; unrelated content is unchanged | harness |

Total: 12 cases
