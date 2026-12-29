# Whalesong

Whalesong is a third-person 3D whale simulator for the web. The first prototype explores how a whale's size can make a dark, unfamiliar ocean feel safe. We chose Three.js and TypeScript. There is no playable build yet.

## Project records

| Record | Status |
| --- | --- |
| [F001 Dive into the deep](docs/prototype.md) | Draft, pending implementation |
| [Decision log](docs/decisions.md) | Web stack and workflow agreed |
| [Dependencies](docs/dependencies.md) | Planned tools only |
| [Feature template](docs/feature_template.md) | Start new feature records here |

## Working on Whalesong

Read the [development guide](docs/development.md) and [agent instructions](AGENTS.md). Follow the [language policy](docs/development.md#language-policy) for new material. Record the goal and acceptance criteria in the relevant feature record before implementation.

Run these checks from the repository root with Node.js, Git and a POSIX shell.

```sh
node --test scripts/docs.test.mjs
git status --short
git diff --check
```

The documentation tests check local links and feature IDs in this index. Inspect new files separately. After staging the intended files, run `sh scripts/check.sh` to check whitespace and common secret filenames. Review `git diff --cached` and verify asset provenance before committing.

Add tool versions and instructions for running, testing and building the game here when the web project is ready.
