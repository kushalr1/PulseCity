# Feedback 1 (gate, approved by user)
- Fixed pool of up to 4 permanent slots (never mount/unmount) is accepted instead of strict A/B.
- AC-1 measurement: report (a) UI-thread fade-start time vs release (temporary log, removed after) and (b) first visibly changed frame in the recording; easeInOutCubic makes (b) ~80–100 ms even when start is immediate.
