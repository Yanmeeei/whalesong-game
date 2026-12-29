# Working on Whalesong

## Project vision

Whalesong is a personal, web-based 3D whale simulator to share with friends. Keep the deep ocean dark and mysterious. The player feels safe because they can see and feel the immense size of the whale they control. Use the third-person camera, block art, movement and environmental cues to convey that scale. Prioritize immersion and atmosphere when weighing new mechanics. See [F001](docs/prototype.md) for the first playtest.

Keep exploration self-directed. Exclude quest systems, combat, leveling and survival pressure from future designs. See [D009](docs/decisions.md#d009--self-directed-exploration-accepted).

## Respect natural whale behavior

Before designing or changing how whales move, dive, breathe, communicate or interact, consult reliable research on the relevant species and behavior. Distinguish observed behavior from assumptions, especially when drawing on another species. In the feature record, cite the sources and explain any simplifications made for playability, visual clarity or atmosphere. See [D008](docs/decisions.md#d008--natural-whale-behavior-accepted).

## Owner and agent responsibilities

The owner directs the game, sets priorities and quality expectations, playtests builds and makes final product decisions. Agents handle implementation, maintenance, testing, documentation and independent code review. Give the owner clear ways to evaluate changes without requiring them to read code.

## Communication

- Communicate in Chinese. Explain recommendations and trade-offs in accessible terms. Challenge assumptions constructively and flag risks, design inconsistencies and technical debt.
- Follow the [language policy](docs/development.md#language-policy). Write game design, feature requirements and playtest feedback in Chinese. Write engineering content and review reports in English. Summarize reviews for the owner in Chinese.

## Development philosophy

Work toward one verifiable goal at a time. Prefer small, maintainable, testable modules. Deliver the smallest playable change that tests the design. Measure before optimizing. Protect quality even when a shortcut would save time.

## Agent autonomy

- Make routine technical decisions within the agreed scope. State reversible assumptions when requirements are unclear. Flag unrelated improvements separately.
- Consult the owner before changing creative direction, core player experience, scope, engine or long-term architecture. Leave asset licensing decisions to the owner.
- You may add necessary free dependencies after checking and documenting them in the [dependency register](docs/dependencies.md). Ask first if payment, unclear licensing or external transfer of user data is involved.

## Starting and handing off work

- Read [README.md](README.md) and the [development guide](docs/development.md) first, then inspect Git status and relevant diffs. Read [project status](docs/project_status.md), the [roadmap](docs/roadmap.md) and the linked records relevant to the task. Reconcile the baseline with Git before resuming. Assume no prior conversation is available.
- Treat roadmap proposals as open questions. Check the recorded scope and owner feedback before implementing a milestone.
- Follow the [handoff procedure](docs/development.md#milestone-handoffs) at milestones and mid-stage pauses. Save changed decisions, evidence, unfinished work and the next concrete action in the repository. Keep the handoff usable without transcripts or local-only artifacts.

## Engineering guidelines

Follow existing structure and formatting. Avoid unrelated refactors, bulk formatting and unrelated asset edits. Use the appropriate tools for generated files.

## Testing and quality assurance

- Define acceptance criteria before implementation. Run relevant tests and playtest gameplay changes against those criteria. Explain any blocked checks.
- Follow the [independent review process](docs/development.md#testing-and-independent-review) for features, fixes, dependency changes and engineering configuration. A separate agent must review the latest changes. Mark unavailable reviews as pending. Documentation-only changes may be self-reviewed.

## Documentation requirements

Maintain one record per feature, including iterations, tests and reviews. Document local decisions there and cross-feature decisions in the [decision log](docs/decisions.md). Include reasons and trade-offs. Update documentation alongside changes to behavior, conventions or startup instructions.

## Milestone status updates

The agent leading the milestone updates its current status at each transition, before continuing work or handing off. Keep the milestone header, project status and roadmap consistent. Keep current progress in project status, scope in the roadmap, and evidence in milestone and feature records. Update README navigation when records move or appear. Preserve earlier iteration notes as history. A feature spanning multiple milestones can remain open after one milestone is accepted.

| Event | Required update |
| --- | --- |
| Owner confirms scope | Replace the draft summary with confirmed goals, exclusions and acceptance criteria. Identify decisions still open. |
| Implementation begins | Mark the milestone in progress and record the active task and next step. |
| Implementation finishes | Record the tested revision or working diff, check results and gaps. Mark independent review pending where required. |
| Review concludes | Link the verdict. Mark ready for playtesting only once required checks, review and documentation are complete. Include playtest steps. |
| Changes requested or work blocked | Record the reason and next action. Return to development for fixes and repeat affected checks and review. |
| Owner accepts | Record exact feedback, tested version, deferred items and next step. Mark only the accepted scope complete. |
| Local commit completes | Verify the recorded work is traceable through Git history. Report the commit ID and include it in the next handoff update. |

Before pausing, compare current summaries against the latest evidence. Resolve stale labels in the work you own. Flag discrepancies in another active milestone to the owner without editing that work.

## Git and version control

Follow the [milestone workflow](docs/development.md#workflow). Keep main runnable at the latest accepted gameplay.

- Agents may edit in-scope code, run tests, add documented free dependencies under the rules above, create a local milestone branch from main and commit their own work on that branch without asking again.
- Use one branch per milestone, e.g. `milestone/m02-swimming`. Check the branch and working tree first. Preserve other sessions' work and use a separate worktree for simultaneous changes when needed.
- Before each owner playtest, save the exact runnable iteration as a local commit. Verify that required tests and independent review cover it. Link the commit from the milestone record and report its ID. Keep prior playable commits reachable.
- Require explicit owner authorization for commits outside the active milestone branch, merges into main, pushes, tags, releases, publishing, branch deletion, history rewrites and discarding changes. Owner acceptance alone grants none of these permissions.
- Check `git diff --check` and inspect new files. Stage only intended paths, inspect `git diff --cached` and run `sh scripts/check.sh`. After an authorized push, verify the remote commit and CI result for that exact revision.

## Definition of done

- Report what changed, actual verification results, material assumptions and anything still unverified. Keep the recorded status accurate.
- Mark a feature ready for owner playtesting only after required checks and independent review pass and documentation is current. Provide steps to reproduce the experience and explain what to observe.
- Only the owner can accept the experience. Record their feedback and the tested version. Record acceptance separately from integration and publication approvals.
