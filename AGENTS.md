# Repository Guidelines

## Project Structure & Module Organization
- Keep application logic in `src/` (e.g., `src/index.js`, `src/utils/`), and isolate integration points (API clients, config loaders) under `src/services/`.
- Place tests in `tests/` mirroring the `src/` tree (`tests/utils/thing.test.js`), and store shared fixtures under `tests/fixtures/`.
- Add developer tooling and automation to `scripts/` (shell or Node helpers) and keep project metadata at the root (`package.json`, `package-lock.json`).
- Use `assets/` for static files if needed; avoid mixing runtime code and assets in the same folder.

## Build, Test, and Development Commands
- `npm install` — install dependencies (run after pulling new changes).
- `npm test` — runs the test suite; replace the placeholder script in `package.json` with the real test runner before adding tests.
- `npm run lint` — configure a lint script (e.g., ESLint) and add it to `package.json`; run before opening a PR.
- `npm run dev` — optional local runner; add if/when you introduce a dev server or watch mode.

## Coding Style & Naming Conventions
- Use 2-space indentation, semicolons, and single quotes for JavaScript; prefer `const`/`let` over `var`.
- Name files and modules in lower-kebab-case (`user-service.js`); classes and React components (if added) use PascalCase.
- Keep functions small and pure where possible; extract shared helpers into `src/utils/`.
- Run formatters and linters via npm scripts to keep CI and local output consistent; avoid editor-specific configs checked into the repo unless shared by the team.

## Testing Guidelines
- Prefer a lightweight runner like Jest or Vitest; configure coverage thresholds in the chosen tool (e.g., `--coverage`).
- Name tests with `.test.js`; group related tests using `describe` blocks that mirror module names.
- For integration tests, stub external calls; keep fixtures minimal and close to production shapes.
- Ensure new features land with tests; critical bug fixes should include regression coverage.

## Commit & Pull Request Guidelines
- Write imperative, concise commit messages (e.g., `add user validation`, `fix auth middleware`); squash fixups before merging.
- In PR descriptions, include: purpose, key changes, tests performed (`npm test`/`npm run lint`), and any follow-ups.
- Link related issues or tasks; attach screenshots or logs if the change affects UX or dev tooling.
- Keep changes scoped; prefer smaller PRs that are easy to review and revert if needed.

## Security & Configuration Tips
- Do not commit secrets; use environment variables and local `.env` files kept out of version control.
- Add `.nvmrc` or document the Node.js version used; align CI and local environments.
- Pin dependencies where possible (`package-lock.json` is tracked); review updates for transitive security fixes.
