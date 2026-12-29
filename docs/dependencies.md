# Third-party dependencies

The M0 toolchain implements [D002](decisions.md).

| Scope | Tools | Purpose |
| --- | --- | --- |
| Runtime | three | 3D scenes and rendering |
| Development | TypeScript, Vite, pnpm | Type checking, builds and package management |
| Quality | ESLint, Prettier | Static analysis and formatting |
| Tests | Vitest, Playwright | Logic and browser regression tests |

## Change register

Check whether existing tools suffice. Verify provenance, license, maintenance, known risks and browser bundle impact. Ask the owner before accepting costs, unclear licensing or external transfer of user data.

Append a row for every direct dependency addition, upgrade, replacement or removal. Update the manifest and lockfile together. Track transitive dependencies in the lockfile and document exceptional risks here.

| Package and version change | Scope and rationale | Source and license | Risks and alternatives | Feature or decision | Verification |
| --- | --- | --- | --- | --- | --- |
| three 0.188.0 | WebGL scene | npm, MIT | Main download cost. Direct WebGL would require custom rendering code. | M0 / D002 | Production build and Chrome |
| vite 8.4.6, vitest 5.1.2 | Build and unit tests | npm, MIT | Keep versions compatible. Separate build and test runners would need more setup. | M0 / D002 | Build and unit tests |
| typescript 6.0.3 | Strict types | npm, Apache-2.0 | Version 7 conflicts with the lint parser. | M0 / D002 | Type and peer checks |
| @types/node 24.19.5, @types/three 0.188.0 | API declarations | npm, MIT | Match runtime versions to avoid stale declarations. | M0 / D002 | Type check |
| eslint 10.17.0, @eslint/js 10.0.1, typescript-eslint 8.77.0, prettier 3.10.3 | Lint and format | npm, MIT | Check parser compatibility before upgrades. Manual review alone misses style drift. | M0 / D003 | Lint and format checks |
| @playwright/test 1.66.1 | Production smoke test | npm, Apache-2.0 | Requires browser binaries. Local Chrome is available via PW_CHANNEL=chrome. | M0 / D003 | Chrome smoke test |
| pnpm 11.25.0 | Reproducible installs | npm, MIT | Requires a separate CLI from npm. | M0 / D002 | Lockfile generated |
