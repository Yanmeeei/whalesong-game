# Whalesong

Whalesong is a third-person 3D whale simulator for the web. The first prototype explores how a whale's size can make a dark, unfamiliar ocean feel safe. We chose Three.js and TypeScript. M3 adds gradual dives and ascents with a trailing camera.

## Resume work

Start with [project status](docs/project_status.md) for the last verified build, open decisions and next action. The [roadmap](docs/roadmap.md) separates planned work from proposals. The [backlog](docs/backlog.md) holds unscheduled ideas. Follow the [handoff procedure](docs/development.md#milestone-handoffs) when switching conversations.

## Project records

| Record | Purpose |
| --- | --- |
| [M0 Engineering foundation](docs/milestone_0.md) | Web toolchain and reef scene |
| [M1 Whale shape and swimming motion](docs/milestones/m01.md) | Whale model, animation and playtest evidence |
| [M2 Swimming and momentum](docs/milestones/m02.md) | Swimming, gliding, braking and steering tests |
| [M3 Diving and camera](docs/milestones/m03.md) | Depth steering and camera playtests |
| [F001 Dive into the deep](docs/prototype.md) | Design and acceptance criteria for diving |
| [Decision log](docs/decisions.md) | Design and engineering decisions |
| [Dependencies](docs/dependencies.md) | Installed versions and licenses |
| [Feature template](docs/feature_template.md) | Start new feature records here |

## Working on Whalesong

Read the [development guide](docs/development.md) and [agent instructions](AGENTS.md). Follow the [language policy](docs/development.md#language-policy) for new material. Record the goal and acceptance criteria in the relevant feature record before implementation.

Run these checks from the repository root with Node.js, Git and a POSIX shell.

```sh
node --test scripts/docs.test.mjs
git status --short
git diff --check
```

Use a full Git checkout. Documentation tests check local links, heading anchors, feature IDs and reviewed M2 playtest revisions. Inspect new files separately. After staging the intended files, run `sh scripts/check.sh` to check whitespace and common secret filenames. Review `git diff --cached` and verify asset provenance before committing.

## Run the scene

Use Node.js 24 and pnpm 11.25.0. With Node installed, run `npm install --global pnpm@11.25.0` if needed.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm dev
```

Open the local URL printed by Vite in a WebGL 2 browser. The whale starts at rest. Tap W for one four-second stroke or hold W for continuous propulsion. Release after the initial stroke to glide. Tap A/D to correct course or hold to turn, including from rest or during a glide. Hold Shift to dive or Space to rise. Release to level off at the new depth. Hold S to brake without reversing. Use R or Reset to return to the start. Pause and Resume freeze and resume the scene. Reduced motion starts paused. This iteration requires a keyboard for swimming.

Run `pnpm check` for formatting, lint, types, documentation, unit tests, production build and Chromium browser tests. Stop any existing Vite preview for this project before checking. The test starts its own preview on port 4173 and saves screenshots under test-results/. Use `pnpm test` for unit tests alone or `pnpm build` followed by `pnpm preview` for manual production checks. See [visual comparisons](docs/development.md#visual-comparisons) for the eight M2 references and review warnings. GitHub Actions runs the same checks on push and pull request.
