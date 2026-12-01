# Factory policy
Per-repo rules the orchestrator and agents follow. Only the repo owner edits this file.
A global or project CLAUDE.md always wins over anything here, so this file can tighten those
rules but never loosen them.

Database: specs-only
  # specs-only: no agent connects to, queries or changes a database. The planner writes table and
  # procedure specifications, and the run pauses until the user or DBA confirms the work is done.
Auto commits: per-job-on-branch
  # per-job-on-branch: in /factory auto, commit each APPROVED job on the current branch.
  # none: never commit; the user does all git work.
Protected branches: main, master, develop
Max rounds: 3
Default mode: fast
  # fast: intake, one planner, one gate, one combined reviewer + tester. Risky jobs (Escalate on)
  # and --thorough use the full loop.
Read budget: 8
  # Files an agent may read beyond the ones named in intake.md/plan.md; more → it asks instead.
Opus agents: business-analyst, planner, quick-planner
Security on Opus when risky: yes
Test cases target: 25
Escalate on: db, auth, payments, sync, installers, sensitive-data
  # Applied narrowly: sync = changes to data synchronisation (sync, upload, offline DB refresh,
  # update packages, provisioning), not device queues or hardware workflows.
Blocked commands: report as pending user steps
  # When a hook or permission check blocks a build, test or run command, nobody works around it.
  # The builder or tester records the exact command for the user and marks the affected test
  # cases MANUAL.
High-reasoning agents: business-analyst, planner, quick-planner
Security review reasoning when risky: high
