# Gradelink AI Bot Frontend

A modern, feature-rich frontend application for the Gradelink AI Bot platform, built with React, TypeScript, Vite, Redux, MUI, and Tailwind CSS. It provides a user-friendly interface for managing AI-powered applications, knowledge sources, chat reviews, and more.

---

## Features

- **User Authentication**: Secure login and signup flows.
- **Role-Based Access**: Admin, Reviewer, and User roles with protected routes.
- **Knowledge Source Management**: Add, configure, and manage various data sources (websites, cloud, email, etc.).
- **LLM Application Library**: Create, configure, and manage AI/LLM-powered applications.
- **LLM Comparison**: Compare different Large Language Models (LLMs) with prompts and advanced settings.
- **Manual Review & Chat Review**: Review chat interactions and application outputs.
- **Widget Embedding**: Generate and preview embeddable widgets for integration into external sites.
- **User Management**: Admin interface for managing user details and permissions.
- **Real-Time Features**: Uses Socket.IO for real-time updates and notifications.
- **Modern UI**: Built with Material UI and Tailwind CSS for a responsive, accessible, and attractive interface.

---

## Tech Stack

- React + TypeScript
- Vite (for fast development and build)
- Redux (state management)
- Material UI (MUI) (UI components)
- Tailwind CSS (utility-first styling)
- Socket.IO (real-time communication)
- Axios (API requests)

---

## Getting Started

### Prerequisites

- Node.js >= 20.11.0
- pnpm >= 8.14.1

### Installation

```bash
pnpm install
```

### Run in Development

```bash
pnpm dev
```

The app will be available at `http://54.215.173.113:5001` (Vite default) unless configured otherwise.

### Build for Production

```bash
pnpm build
```

### Preview Production Build

```bash
pnpm preview
```

### Lint

```bash
pnpm lint
```

### Format Code

```bash
# Format all files
pnpm format

# Check formatting without making changes
pnpm format:check
```

### Type Checking

```bash
pnpm typecheck
```

### Run All Checks

```bash
# Run linting, formatting check, and type checking
pnpm check

# Fix formatting and linting issues
pnpm fix
```

### Development Workflow

1. **Before committing**: Run `pnpm check` to ensure code quality
2. **Auto-fix issues**: Use `pnpm fix` to automatically fix formatting and linting issues
3. **Format on save**: VS Code will automatically format files on save (requires Prettier extension)
4. **Pre-commit**: The `prepare` script runs automatically on `pnpm install`

### ESLint Configuration

This project uses ESLint 9.x with the new flat config format (`eslint.config.js`). The configuration includes:

- TypeScript support with `@typescript-eslint`
- React Hooks rules with `eslint-plugin-react-hooks`
- React Refresh rules for Vite development
- Prettier integration to prevent conflicts

---

## Project Structure

- `src/pages/` – Application pages (App Library, Chat Review, Login, etc.)
- `src/components/` – Reusable UI components
- `src/store/` – Redux store, actions, reducers, slices
- `src/assets/` – Images, icons, SVGs
- `src/utils/` – Utilities, constants, content, feature flags
- `src/routes/` – Route definitions and protection logic

---

## Customization

- **Theme & Fonts**: Configurable via the UI and Tailwind settings.
- **LLM Integration**: Add/compare LLMs in the App Library (includes advanced parameters like temperature, top-k, top-p).
- **Widget Embedding**: Generate snippets to embed widgets into external websites.

---

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/YourFeature`)
3. Commit your changes (`git commit -m "Add YourFeature"`)
4. Push to the branch (`git push origin feature/YourFeature`)
5. Open a Pull Request

---
