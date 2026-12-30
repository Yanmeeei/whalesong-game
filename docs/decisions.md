# Decision log

Append numbered entries with status, context, choice, trade-offs and related records. Acceptance records a choice. See the [README](../README.md) for implementation progress.

## D001 · Perspective and block art (accepted)

Keep the deep ocean mysterious. A third-person view lets players see the whale's size and feel safe. Use block art for the prototype and as the default direction for the finished game. Limited geometric detail puts more weight on silhouettes, motion and scale references. Validate in [F001](prototype.md).

## D002 · Web stack (accepted, implementation pending)

Friends should be able to play through a link, and agents should be able to inspect models and logic directly. Use TypeScript, Three.js and Vite. Separate movement from rendering. Defer ECS and UI frameworks. We will manage the camera, update loop and graphics resources ourselves. See [planned tools](dependencies.md). Plan to run checks in GitHub Actions. Hosting remains open.

## D003 · Quality and delivery (accepted)

Maintain one record per feature across iterations. Automate repeatable checks, use independent agent review for implementation and leave experience acceptance to the owner. Review adds time, so documentation-only changes allow self-review. See the [development guide](development.md).

## D004 · Dependencies (accepted)

Agents may add necessary free dependencies to reduce routine decisions for the owner. Track additions, upgrades and removals in the [register](dependencies.md) to manage maintenance and licensing costs.

## D005 · Working languages (accepted)

Preserve creative intent in Chinese and keep engineering records consistent in English. Readers will cross language boundaries when tracing a feature to its implementation. Link records and summarize reviews in Chinese to avoid maintaining parallel translations. The [language policy](development.md#language-policy) defines the rules.

## D006 · M0 tooling compatibility (accepted)

Use Node 24 and pnpm 11.25.0 locally and in CI. TypeScript 7 exceeded the supported peer range of typescript-eslint 8.77.0. Use TypeScript 6.0.3 until the parser supports a newer compiler. This defers compiler features and keeps lint and type checks compatible. See [M0](milestone_0.md).

## D007 · Repository handoffs (accepted)

Work can span conversations and agents. Keep the latest resumption point in [project status](project_status.md) and retain evidence in milestone and feature records. Use one main conversation per milestone by default. The snapshot can drift, so reconcile it with Git on entry and refresh it at meaningful checkpoints. See [handoffs](development.md#milestone-handoffs).

## D008 · Natural whale behavior (accepted)

The owner adopted respect for natural whale behavior as a long-term design principle after reviewing head movement in [M1](milestones/m01.md). Ground gameplay in research and document where the simulation departs from observations. This keeps design choices open to revision when evidence is limited or species differ. For example, [F001](prototype.md) uses measurements from toothed whales to approximate the motion of a whale whose species remains unspecified. See the [agent instructions](../AGENTS.md#respect-natural-whale-behavior).

## D009 · Self-directed exploration (accepted)

The owner ruled out quest systems, combat, leveling and survival pressure across the project. Swimming, curiosity and the ocean itself should give players reasons to explore. This leaves discovery and movement to sustain interest without mandatory objectives or progression rewards. Under [D008](#d008--natural-whale-behavior-accepted), surfacing can express natural behavior while remaining voluntary. Avoid hunger meters, oxygen deadlines and death penalties. See the [roadmap](roadmap.md) and [backlog](backlog.md).

## D010 · Recoverable milestone iterations (accepted)

M1's first playtest recorded file IDs without a recoverable commit. Starting with M2, use one local milestone branch and preserve a runnable commit for every owner playtest. This adds small commits but enables comparisons and rollback. Agents may make local milestone commits autonomously. The owner controls integration, publishing and destructive operations. See [permissions](../AGENTS.md#git-and-version-control) and [workflow](development.md#workflow).

## D011 · Accepted gameplay regression checks (accepted)

The owner requested P1 regression protection after [M2](milestones/m02.md). Preserve sampled movement and framing constraints in executable tests. Compare fixed scene captures with versioned references and surface differences for human review. This keeps image noise from blocking CI while deterministic failures remain actionable. Store capture conditions and review instructions in the [development guide](development.md#visual-comparisons). Revisit thresholds if CI results show persistent noise.

The [M2 P1 review](reviews/m2_p1.md) covers the initial checks and eight references.
