# Third-party dependencies

No project dependencies are installed. These tools are planned under [D002](decisions.md).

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
