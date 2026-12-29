# Development guide

## Language policy

Use one authoritative version of each document. Choose the language by purpose, including when linking records across languages.

| Material | Language |
| --- | --- |
| Owner conversations, progress updates and review summaries | Chinese |
| Game design, art direction, feature requirements, playtest instructions, feedback and acceptance decisions | Chinese |
| README, AGENTS.md, engineering guides, technical designs, dependency records and decision log entries | English |
| Code, identifiers, comments, filenames, directories, configuration, JSON keys and data fields | English |
| Branch names, commit messages, test cases, diagnostics, logs and independent review reports | English |
| Player-facing text | Use stable English keys and localized values for each supported language. |

In Chinese feature records, describe expected behavior in Chinese. Link to English tests and review reports. Preserve exact commands, diagnostics, identifiers and original quotes. Provide translations on demand without maintaining duplicate documents.

## Workflow

1. Define one observable change and a pass condition. For tooling, specify inputs and expected outputs.
2. Small fixes and documentation can go directly on main. Use a branch for risky experiments, engine upgrades or multi-commit features, e.g. `git switch -c experiment/movement`. Solo work does not require a pull request.
3. Build the smallest playable change with placeholder assets. Keep unrelated cleanup separate.
4. Verify the normal path, an edge case and reset behavior. Reproduce bugs before fixing them and repeat the same steps afterward.
5. Complete the applicable review below. With authorization, stage intended files with `git add -- path`, inspect `git diff --cached` and run `sh scripts/check.sh`. Keep commits focused. Use feat, fix, docs, test, refactor or chore, e.g. `fix: reset momentum on restart`.
6. Merge successful experiments into main only with authorization. Recheck affected paths. Record failed experiments before deciding whether to retain the branch. Keep main runnable once a playable build exists.

## Code style

- Use UTF-8, LF, a final newline and no trailing whitespace. Use four spaces by default and two for JSON and YAML. Keep .editorconfig aligned with formatter and engine requirements.
- Enable strict TypeScript. Validate external data from unknown and declare return types for exports. Never weaken checks, remove assertions or skip tests to get a passing result.
- Use camelCase for variables and functions, PascalCase for types and classes. Name functions with verbs, booleans as predicates and quantities with units such as cooldownSeconds. Explain design reasons and edge cases in comments. Use Prettier and ESLint.
- Separate input, simulation and rendering. Give mutable state one owner. Prefer pure movement functions with explicit inputs and time steps. Use fixed steps for physics and elapsed time for continuous motion. Record random seeds for reproduction.
- Keep tuning values in feature configuration. Prefer composition. Rendering modules own Three.js object creation and disposal. Split files by responsibility without a fixed line limit. Measure before optimizing.

## Files and assets

Create directories as needed. Prefer lowercase names with underscores, respecting tool conventions. Avoid paths that differ only by case. Keep local drafts in local/ and exports in exports/ at the repository root. Both are ignored. Track sources, configuration, lockfiles and required engine metadata.

Record author, source URL, license, modifications and attribution requirements beside third-party assets. Keep assets with unclear rights local. Evaluate Git LFS and remote quotas before adding large binaries. Keep secrets local and use placeholders in .env.example. Filename checks cannot detect embedded secrets.

## Documentation

Start each feature from the [template](feature_template.md) in docs/features/fNNN_name.md. Register its ID, link and status in the [README](../README.md). Keep F001 at its existing path. Append iterations and bug fixes without erasing earlier conclusions. Document local choices in the feature and cross-feature decisions in the [decision log](decisions.md). Include rationale and trade-offs. Link superseding decisions both ways. Update the [dependency register](dependencies.md) alongside dependency changes. Deliver documentation with the change.

## Testing and independent review

1. Map acceptance criteria to tests before implementation. Write a failing regression test before fixing a reproducible bug. Fix inputs, time and random seeds for motion tests.
2. For documentation, run `node --test scripts/docs.test.mjs`, check Git whitespace and inspect meaning and new files manually. Once the web project exists, require formatting, linting, type checks, Vitest and a production build. For interaction or rendering changes, also run Playwright and record browser, device and screenshots. Mark unavailable checks as unverified.
3. For each feature, fix, dependency or engineering configuration change, have an agent independent of implementation review the exact revision. Supply the feature record, complete diff including new files and test evidence. Verify key tests against acceptance criteria, regressions, edge cases, dependencies, resource disposal and documentation. Documentation-only changes may be self-reviewed.
4. Link the English review from the feature or decision. Include reviewer, revision, locations, impact, reproduction steps and verdict. Incorrect behavior, missing critical tests and security issues block approval. Rerun affected tests after fixes and request independent review of the latest diff. If unavailable, mark review pending. Self-review cannot replace independent review.
5. After tests and review pass, provide playtest instructions. Record the owner's exact feedback, revision and next step. Only the owner can accept the experience. Acceptance does not authorize a commit or release.

## Milestone handoffs

Use one main conversation per milestone by default. A new conversation can resume at any point. Keep the following records usable without chat history.

| Record | What belongs there |
| --- | --- |
| [Project status](project_status.md) | Replace the current snapshot with the last verified baseline, active work, open questions, blockers and next action. |
| [Roadmap](roadmap.md) | Keep the intended sequence and links. Label proposals explicitly. |
| [Milestone template](milestones/template.md) | Create docs/milestones/mNN.md for each new stage. Keep M0 at its original path. Append scope, evidence and owner feedback by iteration. |
| Feature and decision records | Keep behavior and rationale at their original links. A feature can span milestones. |

Write planning, handoff and owner-facing milestone records in Chinese. Keep technical decisions and review reports in English.

1. **Resume.** Compare the snapshot with `git status --short --branch`, `git log -3 --oneline`, staged and unstaged diffs and relevant new files. Verify the referenced baseline with `git show --stat <revision>`. Resolve discrepancies from the files and recorded evidence. Flag missing approvals or conflicting scope.
2. **Plan.** Confirm open product decisions with the owner. Define one testable outcome, exclusions and acceptance steps before implementation. Preserve the distinction between proposals and commitments.
3. **Pause or finish.** Update the snapshot whenever progress, blockers or scope change, including mid-milestone. Record the tested revision or base plus pending paths, commands and results, review status, owner feedback and the first concrete next action. Distinguish local checks, hosted CI and deployment. Link durable evidence or give reproduction steps for ignored artifacts.
4. **Verify.** Follow links from README, run `node --test scripts/docs.test.mjs` and check whitespace. Confirm a new reader can identify what runs, what remains uncertain and where to resume. Do not mark work accepted without owner feedback. Commit or push only with explicit authorization.
