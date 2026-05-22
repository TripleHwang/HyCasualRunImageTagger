# Level Tagging UI Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the static level tagging tool UI into a controlled dark operations interface with field-notebook accents.

**Architecture:** Keep the app static and behavior-preserving. Use `index.html` for semantic grouping, `styles.css` for the visual system, and `app.js` only for small class hooks where generated timeline/tag markup needs richer styling.

**Tech Stack:** Plain HTML, CSS, and browser JavaScript.

---

## File Structure

- Modify `index.html`: group top-bar actions into command clusters and add semantic class hooks.
- Modify `styles.css`: replace the visual system, layout polish, controls, timeline, tabs, tables, and responsive states.
- Modify `app.js`: only if generated quick-tag/timeline markup needs stable class hooks. No data or export logic changes.

### Task 1: Top Bar And Layout Hooks

**Files:**
- Modify: `index.html`

- [ ] **Step 1: Group top-bar actions**

Wrap the video/new/save/load controls in a `.command-group.project-actions` div and export controls in a `.command-group.export-actions` div. Keep existing element IDs unchanged.

- [ ] **Step 2: Add status class hook**

Add `class="save-state"` to `#saveState` so CSS can style it as a compact badge.

- [ ] **Step 3: Open the app**

Open `index.html` in a browser and confirm controls still appear and IDs remain unchanged.

### Task 2: Visual System CSS

**Files:**
- Modify: `styles.css`

- [ ] **Step 1: Replace CSS variables**

Define charcoal, warm panel, bone text, amber accent, muted text, line, danger, and event colors at `:root`.

- [ ] **Step 2: Restyle base controls**

Update body, buttons, inputs, selects, labels, focus states, and disabled states to match the controlled field ops style.

- [ ] **Step 3: Restyle app shell**

Update `.top-bar`, `.brand`, `.command-group`, `.workspace`, panels, and section dividers so hierarchy is clear.

### Task 3: Tool Regions

**Files:**
- Modify: `styles.css`

- [ ] **Step 1: Video and transport**

Style `.video-area`, `video`, `.transport`, `#timeReadout`, and `#currentLevelBadge` as compact operational controls.

- [ ] **Step 2: Right panel and quick tags**

Style `.tag-panel`, `.panel-section`, `.quick-tags`, `.tag-button`, `kbd`, `.empty-selection`, `#tagEditor`, and editor actions.

- [ ] **Step 3: Timeline**

Style `.timeline-section`, `.timeline-toolbar`, `.timeline`, `.level-band`, `.timeline-marker`, `.timeline-marker.selected`, and `.timeline-playhead`.

- [ ] **Step 4: Bottom data panel**

Style `.bottom-panel`, `.tabs`, `.tab`, `.tab-page`, tables, pills, `pre`, and shortcut help grid.

### Task 4: Verification

**Files:**
- Inspect: `index.html`, `styles.css`, `app.js`

- [ ] **Step 1: Static load verification**

Open `index.html` in a browser and verify the page renders without a server.

- [ ] **Step 2: Visual verification**

Check that top bar, video area, right tag panel, timeline, and bottom tabs are visible, aligned, and readable at desktop width.

- [ ] **Step 3: Interaction smoke test**

Confirm quick tag buttons render, tabs switch, and no obvious JavaScript errors appear during initial load.

- [ ] **Step 4: Git review**

Run `git diff -- index.html styles.css app.js docs/superpowers/plans/2026-05-22-level-tagging-ui-redesign-plan.md` and confirm only planned files changed.

