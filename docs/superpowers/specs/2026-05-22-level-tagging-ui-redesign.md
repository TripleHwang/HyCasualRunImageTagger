# Level Tagging UI Redesign

## Goal

Revise the static Play Video Tagging Tool interface so it feels like a professional level-design analysis tool with a controlled field-notebook character. The current UI is functional but visually flat: panels and buttons have similar weight, the video/timeline hierarchy is weak, and the interface lacks a memorable design point of view.

## Design Direction

Use a `Controlled Field Ops` aesthetic:

- Primary base: precise dark operations tool.
- Secondary influence: field notebook at about 35% intensity.
- Keep long-session usability first. Add personality through structure, borders, contrast, typography, and tag styling rather than decorative noise.

The interface should feel calm, dense, and useful, with a warm editorial accent. It should not become a marketing page, a decorative dashboard, or a bright paper notebook UI.

## Layout

Keep the existing application structure:

- Sticky top command bar.
- Main video area on the left.
- Tag/project panel on the right.
- Timeline below the video.
- Stats/events/export/help panel at the bottom.

Improve visual hierarchy without changing core behavior:

- Make the video area the strongest visual region.
- Make timeline the second-strongest region.
- Make the right panel dense but easier to scan.
- Make bottom data tabs quieter and more table-oriented.

## Top Bar

The top bar becomes a compact command rail.

- Brand area remains left-aligned.
- Save state becomes a small status badge.
- File/project actions and export actions should read as separate groups.
- Buttons should be flatter, more rectilinear, and clearer on hover/focus.
- Avoid oversized rounded pills.

## Video And Transport

The video canvas should have strong framing and minimal distraction.

- Use a near-black video well with a warm, thin border.
- Keep transport controls compact.
- Emphasize time readout with tabular numerals.
- Make current level badge a small operational status tag.
- Use restrained hover/focus states.

## Right Tag Panel

The panel should feel like an annotation console.

- Use section dividers instead of nested cards.
- Project fields remain first.
- Quick Tags should show keyboard keys prominently.
- Tag color should be visible but not loud.
- Selected Tag form should be compact, with clear destructive styling for delete.

## Timeline

Timeline polish is the most important visible improvement.

- Use a precise grid background.
- Level bands should feel like field-note highlighting, using translucent warm/green fills and crisp boundary lines.
- Markers should feel like event needles/flags rather than generic pills.
- Selected markers should use an amber focus ring instead of a plain white outline.
- Playhead remains high-contrast and readable.

## Bottom Data Panel

The bottom panel should support dense review.

- Tabs should be compact and rectangular.
- Active tab should be clear without heavy glow.
- Tables should have stronger sticky headers and better row scanning.
- `pre` export previews should look like tool output, not a decorative card.

## Color And Typography

Palette:

- Deep charcoal background.
- Slightly warm panel surfaces.
- Bone/off-white primary text.
- Muted grey secondary text.
- Amber editorial accent.
- Existing event colors remain recognizable but are tuned for contrast.

Typography:

- Keep system-compatible fonts for reliability in the static app.
- Use weight, casing, spacing, and tabular numerals to create the designed feel.
- Do not scale font size with viewport width.
- Letter spacing stays at `0`.

## Responsiveness

The existing app has a desktop-focused minimum width. Preserve desktop-first behavior for this revision.

- Keep fixed-format tool areas stable.
- Avoid layout shifts on hover, selection, and dynamic data changes.
- Ensure button labels and table text do not overlap.

## Scope

In scope:

- `styles.css` redesign.
- Small `index.html` class/grouping changes if needed for button grouping or labels.
- Small `app.js` class output changes only if needed for timeline/tag styling.

Out of scope:

- Changing tagging/export behavior.
- Adding build tooling.
- Rewriting the app in a framework.
- Adding server requirements.

## Verification

Verify by opening the static app in a browser:

- Main app renders from `index.html`.
- Top bar, video area, tag panel, timeline, and bottom tabs are all visible.
- Quick tag buttons remain usable.
- Timeline markers and selected states remain visible.
- No text overlap in the desktop viewport.

