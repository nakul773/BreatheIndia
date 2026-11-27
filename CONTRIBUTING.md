# Contributing to BreatheIndia

We welcome contributions! This guide explains how to set up the development environment, run tests, and submit pull requests.

## Getting Started
1. **Fork** the repository and **clone** your fork.
2. Ensure you have **Node.js >=18** installed.
3. Install dependencies at the repository root:
   ```bash
   npm install
   ```
4. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
5. Start the development servers (see the README for commands).

## Code Style
- **JavaScript/TypeScript** – Use ESLint with the existing config (`npm run lint`).
- **React** – Follow the project’s component structure under `client/src/components`.
- **TailwindCSS** – Use utility classes; avoid custom CSS unless necessary.
- **Commit messages** – Follow the Conventional Commits spec (e.g., `feat: add location filter`).

## Testing
- **Unit tests** – Run with `npm test` (Jest) for backend and `npm run test:ui` for frontend.
- **End‑to‑end** – The repository includes Cypress tests (`npm run cypress:open`).
- Ensure all tests pass before opening a PR.

## Submitting a Pull Request
1. Create a feature branch: `git checkout -b feat/your-feature`.
2. Make your changes, add tests, and run linting.
3. Push to your fork and open a PR against `main`.
4. Fill the PR template, linking any related issues.
5. Wait for CI to pass and address reviewer feedback.

## Issues & Feature Requests
- Use the **GitHub Issues** page.
- Provide a clear description, reproduction steps, and, if possible, a screenshot or log.

Thank you for helping make BreatheIndia better!