# Factory

You approve the business requirement once. The factory then plans, designs, builds, reviews and
tests in a loop on its own, and comes back to you for the final accept or deny. You only ever
talk to the main agent.

```
feature → business-analyst ══ BUSINESS GATE (you) ══
        → planner  +  test-designer (parallel)      [DB change? → pause for your DB confirmation]
        → designer (skipped for S jobs)
        → builder-<id>  (green build first)
        → reviewers that apply: security · ux · ui · code · tester  (parallel, wait for all)
             ↺ up to 3 rounds; findings go back to the builder, planner or designer
               (a [requirement] finding or a stuck loop comes to you)
        → approver → ready-for-you | needs-human → you: accept · deny · rework
```

## Starting a brand-new app
1. Create the repo yourself: `git init`, make a first commit, then `git checkout -b factory/build`.
   Auto mode commits only on a named branch, never on main.
2. In Claude Code, inside that folder, run `/factory init`, then
   `/factory new-app "<who it is for, what it does, roles, main screens, key rules>"`.
3. At the **product gate**, approve the vision and the ordered backlog, and answer the open
   questions. This one approval covers the business gate of every item.
4. Run `/factory auto`. B01 scaffolds the solution. B02 writes the database specification and then
   pauses: you or the DBA build the database and do the reverse engineering, then reply that the
   DB work is done. After that the factory runs the features in dependency order, one commit per
   approved job.
5. Auto mode stops for a DB change, a blocking question, an escalated job (auth always
   escalates), or the end of the backlog. Answer it, then run `/factory auto` again.
   `/factory add "<idea>"` queues more work at any time.

## Writing a request that needs no questions
Put these in the first message and fast mode starts with no intake questions:
```
/factory "<what to fix or change>
Where: <files / folder / screen / endpoint>
Expected: <what should happen>
Test: <test command, or none>
Don't touch: <anything off-limits>"
```

## Any tech stack
The factory gets each stack's commands, layout, test approach and review focus from profiles in
`~/.claude/skills/factory/stacks/`:

| Kind | Profiles |
|---|---|
| Web | angular, react (Vite or Next.js), vue |
| API | dotnet-api, node-api, python-api, java-spring, go-api |
| Desktop | wpf, winui-maui, electron |
| Mobile | flutter, react-native, android-kotlin, ios-swift |
| Anything else | generic — the planner works out the commands, verifies them, and saves them to `factory/stack.md` |

One app can mix profiles, for example flutter with python-api. To add a stack, copy
`stacks/_template.md`. Skills named in a profile are loaded only if they're installed.
Mobile UI tests need an emulator and iOS needs macOS. Anything this machine can't run becomes a
MANUAL test with exact steps, and you're told about it at the product gate.

## Rules for this repo
`factory/policy.md` sets the database policy, auto-commit behaviour, protected branches, maximum
rounds, which agents use Opus, and the escalation list. A CLAUDE.md always overrides it.

## Commands
| | |
|---|---|
| `/factory <request>` or `/factory fix <request>` | **fast mode** (default): intake only for what's missing → one planner writes requirements, plan and tests → one gate → build → one combined reviewer + tester. Risky jobs, or `--thorough`, use the full loop |
| `/factory new-app <idea>` | vision + ordered backlog, approved at one product gate |
| `/factory add <idea>` | queue one more backlog item |
| `/factory auto` | run the backlog item by item, commit each approved job, stop when you're needed |
| `/factory <feature>` | new job |
| `/factory next` | next ready item in `backlog.md` (dependencies done) |
| `/factory status` | one line per job |
| `/factory accept <id>` | done — you do the git work |
| `/factory deny <id>` | rejected — files left as they are |
| `/factory rework <id>` | back into the loop with your feedback |

## Dashboard
```
cd factory
python3 -m http.server 8765
```
Open http://localhost:8765/dashboard.html. Cards move across the columns. Each round shows chips
for the five reviewers. A struck-through chip means that reviewer didn't apply; a faded chip
means a pass carried over from the previous round. Blue cards are waiting on you, red cards need
a human. If the server stops, the board greys out instead of showing old data as live.

## Size and cost
The planner labels each job S, M or L. **S** jobs run no designer and only the code reviewer and
tester. **L** jobs, or any job with a risk flag, get the full team, and the security review runs
on Opus.

## Files
- `context.md`: repo facts · `memory.md`: shared notes and lessons · `board.json`: state
- `jobs/<id>/`: requirements, plan, test cases, design, build, `round-<n>/` reviews, decision,
  report, timeline, logs
- Agents: `~/.claude/agents/factory/` · Orchestrator: `~/.claude/skills/factory/SKILL.md` ·
  board helper: `~/.claude/skills/factory/board.py`

## Rules in one breath
Agents read files, never the chat, and reply in three lines. Each writes only its own file and
log. No git writes and no database access by anyone. One active job at a time. The approver
escalates on DB, auth, payments, installers, sync, or any FAIL or BLOCKED case.
