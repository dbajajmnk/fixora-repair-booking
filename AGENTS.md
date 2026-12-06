# Development instructions

- Follow [requirements](docs/REQUIREMENTS.md), [architecture](docs/ARCHITECTURE.md) and [design](docs/DESIGN.md). The original assessment takes precedence.
- Prefer DRY, single responsibility, KISS and YAGNI. Keep TypeScript strict, functions cohesive and dependencies minimal; introduce abstractions only for demonstrated needs.
- Use shared interaction tokens and native accessible controls. Preserve keyboard focus, meaningful feedback, responsive layouts and recovery behaviour.
- Enforce business rules on the server with validated inputs, parameterized SQL, transactions and database constraints. Do not weaken private-link or retry protections.
- In this personal submission repository, use a focused branch and reviewed pull request into `main` for further changes. Do not rewrite history, change authorship or merge unverified runtime changes.
- Preserve the dependency lockfile. Never commit real customer data, secrets, private booking links, proprietary assessment material or generated output.
- Run applicable checks, distinguish executed results from proposed checks, document limitations and disclose material AI assistance. Do not invent performance, accessibility or manual testing evidence.
- Keep scope frozen except for confirmed defects or submission documentation corrections.
