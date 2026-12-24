# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`translation-helps-rcl` is a React Component Library (published to npm) for rendering and editing scripture translation helps resources (tN, tQ, tW, tWL, tA, OBS) fetched from a Door43/Gitea (DCS) server. Consumer apps such as `gateway-edit` install it and supply the peer dependencies (React 17/18, MUI v4 + v5, `gitea-react-toolkit`, `scripture-resources-rcl`, `markdown-translatable`).

## Commands

Use yarn.

- `yarn start`: runs the react-styleguidist dev server. It renders the live examples in `src/components/**/*.md` and is the main way to try components.
- `yarn build`: builds the styleguide (the Netlify docs site). It does **not** build the library.
- `yarn test`: runs Jest. Coverage is always collected, and CI (`.github/workflows/test.yml`) runs only this.
- Run a single test file with `yarn jest src/__tests__/flattenTsvObject.test.js`, or a single test with `yarn jest -t "test name"`.
- `yarn format`: runs Prettier (no semicolons, single quotes, JSX single quotes, `arrowParens: avoid`).
- `yarn lint` calls eslint, but eslint is not a dependency and the repo has no eslint config, so this command will not work as-is.
- `yarn prepublishOnly`: Babel transpiles `src/` → `dist/`, which is the published library output (`main: dist/index.js`).
- `yarn pack-next`: bumps the beta prerelease version, transpiles, and creates a `.tgz` for local testing in a consumer app. `yarn bump:beta` only bumps the version.
- `postpublish` creates a `v<version>` git tag and pushes it. Disable it in `package.json` before running `yalc publish` for local testing (see README).

## Local testing with consumer apps

The README describes testing with `yalc`: bump the version in `package.json`, run `yalc publish`, then run `yalc add translation-helps-rcl@<version>` and `yarn` in the consumer app. For release testing, publish a beta version to npm and point the consumer-app PRs at it. Once the library PR merges, publish the final version from `main`.

## Architecture

`src/index.js` re-exports four layers: `common` (constants, book list), `core` (non-React helpers), `components`, and `hooks`. Anything new that consumers need must be added to the matching `index.js` barrel. Code that is not re-exported is internal.

### Data-loading pipeline (hooks)

`useContent` is the main entry point for a resource card:

1. **`useRsrc`** (from `scripture-resources-rcl`) loads the manifest and file content for `owner/languageId/resourceId/listRef`. For TSV resources the content arrives already parsed into an array of rows.
2. **`useTsvItems`** groups the TSV rows into `tsvs[chapter][verse] = [notes]` for the whole book and returns `items` for the current chapter/verse. It handles both TSV formats: the old one with `Chapter`/`Verse` columns and the new one with a `Reference` column. New-format references can be ranges (parsed with `bible-reference-range`). Range notes are added to every verse they cover and tagged with `_referenceRange`. When `fetchMarkdown` is set, it also fetches the linked markdown articles (for example, tW/tA articles referenced from TSV rows) at `contentRef`.
3. **`useExtraContent`** post-processes items. Currently this only applies to the tWL list view: it loads Gateway Language aligned Bibles (`core/glQuotes.js`) and adds GL quotes to each item.

`resourceStatus` (keys from `common/constants.js`) reports loading, error, and initialization state to the app. Fetch errors go through `onResourceError(message, isAccessError, resourceStatus, error)` by way of `processHttpErrors`/`processUnknownError` in `core/network.js`. `isPossibleDisconnectError` decides which HTTP codes count as a possible network disconnect.

`listRef` and `contentRef` are separate refs: one for the TSV list and one for fetched content. This lets a card read from a user's edit branch while other data comes from the default branch.

### Editing and branches

- **`useUserBranch`** + `core/branching.js` determine or create the logged-in user's edit branch. Branches are named per user, optionally per book; see `getUserEditBranch`. The hook returns `contentRef`/`listRef` for `useContent` to use. `updateResourceIdIfObs` maps resource IDs for OBS projects (`projectId === 'obs'`).
- **`useTsvMerger`** applies an edited TSV row back into the `tsvs` structure, updating every copy of a `_referenceRange` note. `core/flattenTsvObject.js` turns `tsvs` back into an ordered row list for saving. Its ordering rules (front/intro rows first) are covered by the only test suite, `src/__tests__/`.
- **`components/BranchMerger`** is a self-contained subsystem (hooks, context provider, dialogs) that syncs a user branch with the repo's default branch using `dcs-branch-merger`. It can check for or pull updates from the default branch and merge the user branch back. All instances share one global operation queue (`utils/queuedOperation.js`) so branch operations never overlap, and operations use retry logic (`utils/withRetry.js`).

### UI components

`Card`/`DraggableCard`/`CardContent`/`TsvContent`/`SettingsCard` make up the resource-card UI. `useCardState` manages item navigation and filter state inside a card, and `useResourceClickListener` handles clicks on resource links inside rendered markdown. Each component's `.md` file is both its styleguide documentation and a working usage example; check it when changing a component's props.

## Conventions

- Plain JavaScript (no TypeScript), documented with JSDoc on hooks and core functions.
- Both MUI v4 (`@material-ui/*`) and v5 (`@mui/*`) are used. `@mui/styled-engine` is aliased to the styled-components engine through `resolutions`.
- The PR template asks for a description and test instructions.
