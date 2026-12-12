# Gemini Guidelines for AbpReact

This document provides comprehensive guidelines for Gemini to follow when working with the AbpReact project, ensuring consistent and high-quality development practices.

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [UI with nuvui (read first)](#-ui-with-nuvui-read-first)
- [Architecture](#architecture)
- [Development Environment](#development-environment)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Testing Strategy](#testing-strategy)
- [Code Quality Standards](#code-quality-standards)
- [Component Development](#component-development)
- [API Integration](#api-integration)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

## 🎯 Project Overview

AbpReact is a modern, full-stack web application template that combines the power of ASP.NET Core with the flexibility of React. It serves as a drop-in replacement for the default Angular UI in ABP Framework projects, offering:

- **Enhanced Performance**: Optimized with Next.js 16, React 19 and modern React patterns
- **Better SEO**: Server-side rendering and static generation capabilities
- **Visual Page Building**: Integrated Puck editor for drag-and-drop page creation
- **Component Documentation**: Comprehensive Storybook integration
- **Modern Development Experience**: TypeScript, the nuvui design system, and advanced tooling

### Key Features

- 🎨 **Visual Editor**: Puck-based page builder with drag-and-drop functionality
- 📚 **Component Library**: The nuvui component library, with Storybook documentation
- 🔐 **Authentication**: Integrated ABP authentication with OpenID Connect
- 👥 **Multi-tenancy**: Full support for ABP's multi-tenant architecture
- 📱 **Responsive Design**: Mobile-first approach with nuvui and plain CSS (BEM)
- 🧪 **Testing**: Comprehensive testing with Vitest and Storybook testing
- 🚀 **Performance**: Optimized bundle size and loading performance

## 🎨 UI with nuvui (read first)

> `CLAUDE.md` carries this same section for Claude Code. Keep the two in sync.

All UI in this project is built with **[nuvui](https://nuvui.nuvraxis.com/docs)** (`@nuvui/react`, `@nuvui/table`, `@nuvui/backgrounds`). shadcn/ui and Tailwind CSS have been removed: there is no `components/ui` folder, no Tailwind config, and no utility classes. Don't add them back.

nuvui differs from shadcn in ways that are easy to get wrong (it's installed, not copied; it isn't Tailwind; one stylesheet per package, loaded once). Before writing or changing any UI, learn it from the two sources below. Don't guess props, parts or token names.

### 1. The nuvui agent skill (in this repo)

`.claude/skills/nuvui/` is the official nuvui skill, pinned to the installed version (see its `SOURCE.md`). Read in this order:

1. `.claude/skills/nuvui/SKILL.md`: what's different about nuvui, the packages, the rules, and which component to use for what.
2. The rule file for the area you're touching: `rules/styling.md`, `rules/composition.md`, `rules/forms.md`, `rules/accessibility.md`, `rules/server-components.md`, `rules/text-and-direction.md`, `rules/packages.md`.
3. The reference file of **every** component you use: `reference/components/<name>.md` (e.g. `dialog.md`, `field.md`, `select.md`), `reference/table/*.md` for tables, `reference/backgrounds/*.md` for backgrounds. Each lists parts, props, CSS variables and "What you need to handle" for accessibility.
4. `tokens.md` for every design token, `blocks.md` and `recipes.md` before building a new screen from nothing.

### 2. The nuvui MCP server

`https://nuvui.nuvraxis.com/mcp` is configured for Gemini CLI in `.gemini/settings.json` (and for Claude Code in `.mcp.json`). It's public and read-only. Use its tools to look things up instead of guessing:

| Tool | Use it to |
|------|-----------|
| `get_rules` | Start here: versions, rules in brief, which component meets which need. With `topic` (`styling`, `forms`, `composition`, `accessibility`, `server-components`, `packages`, `text-and-direction`) for a rule in full. |
| `search_docs` | Find the section that answers a question, e.g. "error message on a field", "sortable table". |
| `list_components` | Every component page, by package. |
| `get_page` | A component's parts, props, examples, CSS variables and accessibility notes. **Call it before using a component.** |
| `list_blocks` / `get_block` | Ready-made screens (sign-in, dashboards, settings, tables) to copy the structure from. |
| `get_tokens` | Design tokens as CSS custom properties (filter with a prefix such as `--color-`). |
| `get_changes` | What changed after a given `@nuvui/*` version. Use it when upgrading. |

The MCP server answers for the **latest** release. If `src/package.json` has an older `@nuvui/react`, pass that version as `version`. When the skill, the MCP server and the installed types disagree, the installed types in `src/node_modules/@nuvui/*/dist` win, because that's what compiles.

### 3. How this project uses nuvui

**Setup** (already done, keep it this way)
- `src/src/app/layout.tsx` loads the stylesheets once: `@nuvui/react/styles.css`, `@nuvui/table/styles.css`, `@nuvui/backgrounds/styles.css` (and Puck's CSS), then `globals.css`. It renders the single `<Toaster />`.
- Dark mode is `data-theme` on `<html>`, read from the `theme` cookie (`src/src/lib/theme.ts`); `ThemeToggle` switches it. There's no theme provider. The admin sidebar remembers its state in the `nuv-sidebar` cookie.
- Fonts come from `next/font`: Geist (`--font-sans`), Geist Mono (`--font-mono`), Bricolage Grotesque (`--font-display`, for headings).

**The brand and shared CSS:** `src/src/app/globals.css`
- Overrides nuvui's semantic tokens (unlayered, so they win over nuvui's `tokens` layer) with the violet "aurora" brand, light and dark.
- Adds app tokens: `--app-accent`, `--app-accent-2`, `--app-glow`, `--app-glass`, `--app-hairline`, `--app-gradient`, `--app-shadow-card`, `--app-shadow-glow`, `--app-code-bg`, `--radius-2xl`.
- Layout primitives to use instead of writing CSS for trivial layout: `.stack` (`--xs/--sm/--lg/--xl`), `.cluster` (`--between/--end/--center/--lg/--xs/--nowrap`), `.grid-auto` (`--grid-min`), `.form-grid` (`--2`, `.form-grid__full`), `.text-muted`, `.text-sm`, `.text-xs`, `.text-mono`, `.text-gradient`, `.truncate`, `.glass`, `.sr-only`.

**Shared components:** `src/src/components/shared/`
- `PageHeader`: every admin page starts with one (it renders the page's `h1`); the page's main action goes in `actions`.
- `CustomTable`: a server-paged TanStack table drawn with nuvui `Table`, `Pagination`, `Empty` and `Skeleton`. Give it an `aria-label`.
- `Search`, `Loader`, `ErrorState`, `AdminLoading`, `AdminErrorBoundary`, `Brand`, `ThemeToggle`.
- The admin shell is `src/src/layout/admin-layout.tsx` with `components/navbar/AdminSidebar.tsx` (nuvui `Sidebar`, built from `AdminMenus` in `src/src/config.ts`) and `AdminTopbar.tsx`.

**Patterns for screens**
- List page: `PageHeader` → toolbar row (`Search` at the start, actions at the end) → `CustomTable`. Statuses are `Badge`s with words, not color alone.
- Forms: each control in `Field` → `FieldLabel` + `FieldControl` + `FieldDescription`/`FieldError`, laid out with `.form-grid form-grid--2`. Keep React Hook Form for state and validation. Submit buttons need `type="submit"` (nuvui's `Button` defaults to `type="button"`).
- Create/edit in a `Dialog` (always with a `DialogTitle`); destructive confirmation in an `AlertDialog` with an `intent="danger"` action.
- Feedback: `toast('Saved', { intent: 'success', description })` from `@nuvui/react`, called in a client component. `Alert` for a message in the page, `Empty` for nothing to show, `Skeleton`/`Spinner` while loading.
- A link that looks like a button is `<Button asChild><Link href>…</Link></Button>`. Auth routes (`/auth/login`, `/auth/logout`) use a plain `<a href>` so the browser does a full page load.
- Icons: `lucide-react` (the project's icon set), sized with `size={16}` and `aria-hidden` when decorative. An icon-only button needs `aria-label`.

**Styling rules**
- Change a component's look with its props first, then its documented `--nuv-*` variables, then tokens. `className` on a nuvui component is for placement only. Never style a `.nuv-*` class, never use `!important`, never set `z-index` on overlays.
- Your own CSS goes in a plain `.css` file beside the component, imported by it, with BEM class names in the component's own block (`.user-list__row`), never the `nuv-` prefix.
- Every color is a token (`var(--color-primary)`, `var(--app-accent)`), never hex, rgb or a named color. Inline `style` only for values that come from data, such as a color a CMS editor picked.
- Mobile first, breakpoints `40rem / 48rem / 64rem / 80rem`, logical properties (`inline-size`, `padding-inline`, `margin-block-start`). Animations only inside `@media (prefers-reduced-motion: no-preference)`; anything that moves for more than five seconds needs a pause button.
- Puck blocks (`src/src/components/puck/components/`): saved pages store their props, so never rename a prop, field key, option value or default. Change labels and styles only.

**Before you call UI work done**
- `pnpm exec tsc --noEmit` and `pnpm lint` pass (TypeScript catches a wrong nuvui prop).
- No `@/components/ui` imports and no Tailwind-style classes (`flex`, `p-4`, `text-muted-foreground`, `bg-*`, `dark:`).
- It works in light and dark, at 320px wide, and with the keyboard alone.

## 🏗️ Architecture

### Frontend Architecture

```
src/
├── app/                    # Next.js app router pages
│   ├── admin/             # Admin interface pages
│   ├── auth/              # Authentication routes
│   └── pages/             # Public pages
├── components/            # Reusable UI components (built with nuvui)
│   ├── shared/           # PageHeader, CustomTable, Search, states, ThemeToggle
│   ├── navbar/           # Admin sidebar/top bar, public header, user menu
│   ├── puck/             # Puck editor components
│   └── [feature]/        # Feature-specific components
├── client/               # API client and types
├── hooks/                # Custom React hooks
├── lib/                  # Utility functions and configurations
└── stories/              # Storybook stories
```

### Backend Integration

- **ABP Framework**: .NET 8 backend with full ABP features
- **OpenAPI**: Auto-generated TypeScript client from OpenAPI spec
- **Authentication**: ABP's OpenID Connect implementation
- **Multi-tenancy**: Tenant-aware API calls and UI

## 🛠️ Development Environment

### Prerequisites

- **Node.js**: 26.12.1 or higher (see `engines` in `src/package.json`)
- **pnpm**: 12.x (pinned by `packageManager`)
- **.NET 8 SDK**: For backend development
- **Git**: Version control

### Tech Stack

| Category | Technology | Version | Purpose |
|----------|------------|---------|---------|
| **Frontend Framework** | Next.js | 16.x | React framework with SSR/SSG |
| **UI Library** | React | 19.x | Component library |
| **UI Components** | nuvui (`@nuvui/react`, `@nuvui/table`, `@nuvui/backgrounds`) | 0.11.x | Component library, tokens and themes |
| **Styling** | Plain CSS with BEM + nuvui tokens | - | No Tailwind; see `src/src/app/globals.css` |
| **State Management** | TanStack Query | Latest | Server state management |
| **Forms** | React Hook Form + Zod | Latest | Form handling and validation |
| **Type Safety** | TypeScript | 5.x | Static type checking |
| **Testing** | Vitest | Latest | Unit and integration testing |
| **Documentation** | Storybook | Latest | Component documentation |
| **Code Quality** | ESLint + Prettier | Latest | Linting and formatting |

## 🚀 Getting Started

### 1. Clone and Setup

```bash
# Clone the repository
git clone <repository-url>
cd AbpReact

# Navigate to frontend directory
cd src

# Install dependencies
pnpm install
```

### 2. Environment Configuration

Create a `.env.local` file in the `src` directory:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:44300
NEXT_PUBLIC_APP_NAME=AbpReact

# Authentication
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key

# Optional: Analytics
NEXT_PUBLIC_GOOGLE_ANALYTICS_ID=your-ga-id
NEXT_PUBLIC_UMAMI_ID=your-umami-id
```

### 3. Start Development

```bash
# Start development server
pnpm dev

# The application will be available at http://localhost:3000
```

## 📁 Project Structure

### Key Directories

```
src/
├── app/                    # Next.js app router
│   ├── admin/             # Admin interface
│   │   ├── cms/          # Content management
│   │   ├── permissions/  # Permission management
│   │   ├── profile/      # User profile
│   │   ├── settings/     # Application settings
│   │   ├── tenants/      # Tenant management
│   │   └── users/        # User management
│   ├── auth/             # Authentication routes
│   └── pages/            # Public pages
├── components/            # Reusable components (built with nuvui)
│   ├── shared/           # Shared building blocks (see "UI with nuvui")
│   ├── navbar/           # App shell navigation
│   ├── landing/          # Public landing page sections
│   ├── puck/             # Puck editor blocks
│   └── [feature]/        # Feature-specific components
├── client/               # API client
├── hooks/                # Custom hooks
├── lib/                  # Utilities and config
└── stories/              # Storybook stories
```

## 🔄 Development Workflow

### 1. Feature Development

```bash
# Create a new feature branch
git checkout -b feature/your-feature-name

# Make your changes
# ...

# Run tests and linting
pnpm test
pnpm lint
pnpm format

# Commit with conventional commits
git commit -m "feat: add new feature"

# Push and create PR
git push origin feature/your-feature-name
```

### 2. Component Development

When creating new components:

1. **Look it up first**: read `.claude/skills/nuvui/SKILL.md` and the reference of each nuvui component you'll use (or call `get_page` on the nuvui MCP server); check `list_blocks` for a screen to start from
2. **Create the component** in `src/components/[feature]/`, composed from nuvui components, with a BEM `.css` file beside it if it needs layout of its own
3. **Add TypeScript types** for props and data
4. **Write Storybook stories** in `src/stories/`
5. **Add tests** using Vitest
6. **Document usage** in Storybook

### 3. API Integration

```typescript
// Use the generated API client
import { client } from '@/client';

// Example: Fetch users
const users = await client.users.getList({
  skipCount: 0,
  maxResultCount: 10
});
```

## 🧪 Testing Strategy

### Unit Testing

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage
```

### Component Testing

```bash
# Run Storybook
pnpm storybook

# Run Storybook tests
pnpm test-storybook

# Build Storybook
pnpm build-storybook
```

### Testing Best Practices

- Write tests for all new components
- Use React Testing Library for component tests
- Mock API calls in tests
- Test both success and error scenarios
- Maintain good test coverage (>80%)

## 📏 Code Quality Standards

### Code Style

- **TypeScript**: Strict mode enabled, no `any` types
- **ESLint**: Follow configured rules
- **Prettier**: Automatic code formatting
- **Conventional Commits**: Follow commit message standards

### Linting and Formatting

```bash
# Check for linting issues
pnpm lint

# Fix auto-fixable issues
pnpm lint:fix

# Format code
pnpm format

# Type checking
pnpm type-check
```

### Pre-commit Hooks

The project uses Husky for pre-commit hooks that automatically:
- Run ESLint
- Run Prettier
- Run TypeScript checks
- Run tests

## 🧩 Component Development

### Component Structure

```typescript
// Example component structure
interface ComponentProps {
  // Define props with TypeScript
}

export function Component({ prop1, prop2 }: ComponentProps) {
  // Component logic
  return (
    // JSX
  );
}

// Export for use
export { Component };
```

### UI Component Guidelines

- Use nuvui components (they wrap Radix UI for accessibility); restyle via props, `--nuv-*` variables, then tokens
- Write component CSS as a BEM-named `.css` file beside the component, using tokens only (no hard-coded colors)
- Follow the full rules in [UI with nuvui](#-ui-with-nuvui-read-first)
- Implement responsive design (check 320px wide)
- Add proper ARIA labels and roles (see each component's "What you need to handle")
- Test with keyboard navigation, in light and dark

### Puck Component Development

When creating Puck blocks:

1. **Create the component** in `src/components/puck/components/`
2. **Define configuration** with proper field types; once a block is in use, keep its prop names and option values stable (saved pages depend on them)
3. **Style it with tokens** in a BEM `.css` file beside it, using nuvui components where they fit
4. **Add Storybook stories** for documentation
5. **Test drag-and-drop functionality**

## 🔌 API Integration

### Generated Client

The project uses OpenAPI to generate TypeScript client:

```bash
# Generate API client
pnpm gen-api
```

### API Usage Patterns

```typescript
// Query data
const { data, isLoading, error } = useQuery({
  queryKey: ['users'],
  queryFn: () => client.users.getList()
});

// Mutate data
const mutation = useMutation({
  mutationFn: (user: CreateUserDto) => client.users.create(user),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['users'] });
  }
});
```

### Error Handling

```typescript
// Global error handling
import { useErrorHandler } from '@/lib/error-handling';

const { handleError } = useErrorHandler();

try {
  // API call
} catch (error) {
  handleError(error);
}
```

## 🚀 Deployment

### Build Process

```bash
# Build for production
pnpm build

# Start production server
pnpm start
```

### Environment Variables

Ensure all required environment variables are set in production:

- `NEXT_PUBLIC_API_URL`
- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`
- Database connection strings
- Redis connection (if using)

### Docker Deployment

```bash
# Build Docker image
docker build -t abpreact .

# Run container
docker run -p 3000:3000 abpreact
```

## 🔧 Troubleshooting

### Common Issues

#### 1. API Client Generation

```bash
# If API client is outdated
pnpm gen-api
```

#### 2. TypeScript Errors

```bash
# Check for type errors
pnpm type-check

# Regenerate types if needed
pnpm gen-api
```

#### 3. Storybook Issues

```bash
# Clear Storybook cache
rm -rf node_modules/.cache/storybook
pnpm storybook
```

#### 4. Build Issues

```bash
# Clear Next.js cache
rm -rf .next
pnpm build
```

### Performance Optimization

- Use React.memo for expensive components
- Implement proper loading states (nuvui `Skeleton` where the shape is known)
- Optimize images with Next.js Image component
- Use dynamic imports for code splitting
- Monitor bundle size with `pnpm analyze`

## 📚 Additional Resources

- [ABP Framework Documentation](https://docs.abp.io/)
- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev/)
- [nuvui Documentation](https://nuvui.nuvraxis.com/docs), the skill in `.claude/skills/nuvui/`, and the MCP server at `https://nuvui.nuvraxis.com/mcp`
- [Radix UI Documentation](https://www.radix-ui.com/)
- [TanStack Query Documentation](https://tanstack.com/query)

## 🤝 Contributing

When contributing to the project:

1. Follow the established coding standards
2. Write comprehensive tests
3. Update documentation as needed
4. Use conventional commits
5. Create descriptive pull requests

---

**Note**: This document should be updated as the project evolves. Always refer to the latest project documentation and codebase for the most current information.
