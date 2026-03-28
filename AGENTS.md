# AGENTS.md

Instructions for AI coding agents working in the swift-code-admin repository.

## Repository Overview

A monorepo with pnpm workspace containing:
- `ui/` - React 19 + Vite admin frontend (TanStack Router, Tailwind CSS 4, Shadcn UI)
- `server/` - Node.js Koa backend (AI SDK, LangChain)
- `plugin/` - Pixso plugin (React + Pixso Plugin CLI)

## Build/Lint/Test Commands

### Root (pnpm workspace)
```bash
# Install all dependencies
pnpm install

# Build all packages
pnpm run build:ui && pnpm run build:plugin

# Start full stack
pnpm run start
```

### UI Package (`cd ui/`)
```bash
pnpm dev          # Start dev server (Vite + HMR)
pnpm build        # Type check + build for production
pnpm lint         # ESLint check
pnpm preview      # Preview production build
```

### Server Package (`cd server/`)
```bash
pnpm start        # Start production server
pnpm dev          # Start with nodemon (auto-restart)
pnpm lint         # ESLint check
pnpm lint:fix     # ESLint with auto-fix
pnpm format       # Prettier format all JS files
pnpm test         # Run Jest tests (single test: pnpm test -- --testNamePattern="test name")
```

### Plugin Package (`cd plugin/`)
```bash
pnpm dev          # Start plugin dev server
pnpm build        # Build plugin for production
pnpm pkg          # Package plugin
```

## Code Style Guidelines

### TypeScript/JavaScript
- Use TypeScript for all new code (strict mode preferred)
- Prefer `type` over `interface` for object shapes
- Use explicit return types on exported functions
- Avoid `any`; use `unknown` with type guards

### Imports
- Use path aliases: `@/` maps to `src/` (UI) or root (plugin)
- Group imports: React/external libs → internal modules → types
- Use named exports; avoid default exports

### Naming Conventions
- Components: PascalCase files and exports (`Button.tsx`)
- Hooks: camelCase with `use` prefix (`useDemoStore.ts`)
- Utilities: camelCase (`utils.ts`)
- Constants: UPPER_SNAKE_CASE for true constants

### React Components
- Use functional components with hooks
- Props interface named `{ComponentName}Props`
- Use `React.ComponentProps<"element">` for HTML props extension
- Prefer composition over inheritance

### Styling (Tailwind CSS 4)
- Use `cn()` utility from `@/lib/utils` for class merging
- Follow Shadcn UI patterns for component variants (cva)
- Use Tailwind v4 syntax (no `tailwind.config.js`)

### State Management
- **UI**: Zustand for global state, TanStack Query for server state
- **Server**: Service classes with clear separation of concerns
- Prefer local state; lift only when necessary

### Error Handling
- UI: Use toast notifications (Sonner) for user-facing errors
- Server: Centralized error middleware (`error.middleware.js`)
- Always log errors with context on server

### API Patterns (Server)
- Controllers: Class-based with async methods
- Services: Encapsulate external API calls (AI SDK, OpenAI)
- Response format: `{ code, data, message }` via `Response` utility

### Git Workflow
- Branch naming: `feature/<name>`, `hotfix/<issue>`
- Commit prefixes: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`

## OpenSpec (Plugin)

The plugin uses OpenSpec for specification-driven development:
- Read `plugin/openspec/AGENTS.md` for detailed workflow
- Use `openspec list` to see active changes
- Use `openspec validate <change-id> --strict` before submitting

## Key Files

- `ui/src/lib/utils.ts` - `cn()` class merger
- `ui/src/lib/query-client.ts` - TanStack Query config
- `ui/src/routeTree.gen.ts` - Auto-generated routes (DO NOT EDIT)
- `server/src/middlewares/error.middleware.js` - Error handling
- `server/src/utils/response.js` - API response formatter
