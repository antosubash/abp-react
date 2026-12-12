# CLAUDE.md

Guidance for Claude Code in AbpReact: a Next.js front end for ABP Framework. The app lives in `src/` (sources in `src/src/`, path alias `@/` = `src/src/`). `GEMINI.md` has the same nuvui guidance for Gemini CLI, plus the wider project guide. **Keep the nuvui sections of both files in sync.**

## Commands

Run from `src/` with pnpm (`npx` may not be available; use `pnpm exec`):

- `pnpm dev`: development server
- `pnpm exec tsc --noEmit`: typecheck
- `pnpm lint`: ESLint (with `--fix`)
- `pnpm build`: production build
- `pnpm storybook`: component docs
- `pnpm gen-api`: regenerate the ABP API client in `src/src/client` (generated, don't edit by hand)

## 🎨 UI with nuvui (read first)

All UI in this project is built with **[nuvui](https://nuvui.nuvraxis.com/docs)** (`@nuvui/react`, `@nuvui/table`, `@nuvui/backgrounds`). shadcn/ui and Tailwind CSS have been removed: there is no `components/ui` folder, no Tailwind config, and no utility classes. Don't add them back.

nuvui differs from shadcn in ways that are easy to get wrong (it's installed, not copied; it isn't Tailwind; one stylesheet per package, loaded once). Before writing or changing any UI, learn it from the two sources below. Don't guess props, parts or token names.

### 1. The nuvui agent skill (in this repo)

`.claude/skills/nuvui/` is the official nuvui skill, pinned to the installed version (see its `SOURCE.md`). Claude Code loads it as the `nuvui` skill: invoke it before any UI work. Then read, in this order:

1. `.claude/skills/nuvui/SKILL.md`: what's different about nuvui, the packages, the rules, and which component to use for what.
2. The rule file for the area you're touching: `rules/styling.md`, `rules/composition.md`, `rules/forms.md`, `rules/accessibility.md`, `rules/server-components.md`, `rules/text-and-direction.md`, `rules/packages.md`.
3. The reference file of **every** component you use: `reference/components/<name>.md` (e.g. `dialog.md`, `field.md`, `select.md`), `reference/table/*.md` for tables, `reference/backgrounds/*.md` for backgrounds. Each lists parts, props, CSS variables and "What you need to handle" for accessibility.
4. `tokens.md` for every design token, `blocks.md` and `recipes.md` before building a new screen from nothing.

### 2. The nuvui MCP server

`https://nuvui.nuvraxis.com/mcp` is configured for Claude Code in `.mcp.json` as the server `nuvui` (and for Gemini CLI in `.gemini/settings.json`). It's public and read-only. Approve it when Claude Code asks on first use. Use its tools to look things up instead of guessing:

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
