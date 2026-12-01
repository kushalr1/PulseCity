| ID | Perspective | AC | Case | Expected | Mode |
|---|---|---|---|---|---|
| TC-1 | Unit | AC-1 | Mix a mood-matching Gurugram demo with a mood-matching demo from another city; vary the random selector. | Every non-null result is a Gurugram record. | Automated |
| TC-2 | Unit | AC-3 | Supply only non-Gurugram demos for the selected mood. | Returns `null`. | Automated |
| TC-3 | Regression | AC-2 | Include real places and all five excluded health categories among otherwise matching records. | None of the excluded records is selected. | Automated |
| TC-4 | Regression | AC-1 | Supply a Gurugram demo that does not match the selected mood plus an eligible matching Gurugram demo. | Selects only the matching Gurugram demo. | Automated |
| TC-5 | Repository | AC-4 | Run focused City World tests, then full test suite. | Both commands pass. | Automated |
