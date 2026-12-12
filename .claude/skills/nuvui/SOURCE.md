# Where this skill comes from

This folder is the nuvui agent skill, copied from the upstream repository
[`Nuvraxis/nuvui`](https://github.com/Nuvraxis/nuvui/tree/2dbe9a78583bf6f89e2867a4c6642f617282c330/skills/nuvui)
at commit `2dbe9a78583bf6f89e2867a4c6642f617282c330`. It describes `@nuvui/react` 0.11.0, the
version this project installs (see `src/package.json`). The upstream `evals/` folder, which is
for the skill's maintainers, is left out.

Don't edit these files by hand: changes are lost on the next update. Put guidance that is
specific to AbpReact in `GEMINI.md` at the repository root instead.

## Updating

When `@nuvui/*` is upgraded in `src/package.json`, refresh this folder from the matching
upstream release, for example with the vendor's installer from the repository root:

```sh
pnpm dlx skills add Nuvraxis/nuvui
```

The nuvui MCP server (`https://nuvui.nuvraxis.com/mcp`, configured in `.mcp.json` and
`.gemini/settings.json`) always answers for the latest release, and takes a `version`
argument for older ones.
