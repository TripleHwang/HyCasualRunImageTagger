# Custom Tags And Draft Files Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add per-project tag definitions, editable shortcuts, and draft file import/export to the static tagging app.

**Architecture:** Keep the app as plain HTML/CSS/JS. Store active tag definitions in `state.tags`, persist them through localStorage drafts and exported `.draft.json` files, and keep existing event/export behavior compatible.

**Tech Stack:** Plain HTML, CSS, browser JavaScript, localStorage, file input/import APIs.

---

### Task 1: Add UI Hooks

**Files:**
- Modify: `index.html`
- Modify: `styles.css`

- [ ] Add hidden file input and `Import Draft` / `Export Draft` buttons to the top bar.
- [ ] Add `Tag Library` editor fields and buttons to the right panel.
- [ ] Add compact styles for tag library controls and tag list rows.

### Task 2: Move Tags Into Project State

**Files:**
- Modify: `app.js`

- [ ] Rename `TAGS` to `DEFAULT_TAGS`.
- [ ] Add `state.tags`.
- [ ] Update all tag lookup/render/shortcut/editor code to use `state.tags`.
- [ ] Keep unknown event types visible with neutral fallback styling.

### Task 3: Add Tag Library Behavior

**Files:**
- Modify: `app.js`

- [ ] Add tag selection, type normalization, add/update, delete, and shortcut collision handling.
- [ ] Prevent deleting core tags: `level_start`, `level_end`, `finish`.
- [ ] Re-render quick tags, editor select options, help, and event views after tag changes.

### Task 4: Add Draft File Import/Export

**Files:**
- Modify: `app.js`

- [ ] Add schema version 2 draft builder.
- [ ] Save/load `tags` in localStorage.
- [ ] Export `<project_id>.draft.json`.
- [ ] Import `.json` draft file and restore project, tags, and events.

### Task 5: Verify

**Files:**
- Inspect: `index.html`, `styles.css`, `app.js`

- [ ] Browser smoke: app loads, quick tags render, tag library renders.
- [ ] Add custom tag and confirm it appears in quick tags.
- [ ] Press shortcut and confirm event is added.
- [ ] Confirm shortcut collision clears previous mapping.
- [ ] Confirm core tag delete is blocked.
- [ ] Export/import draft and confirm tag definitions restore.

