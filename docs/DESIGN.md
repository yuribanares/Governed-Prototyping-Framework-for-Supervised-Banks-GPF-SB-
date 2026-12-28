# Design notes

These notes record the look and motion choices of version 0.5, so that changes stay consistent.

## Layout

- A white left rail (288px, collapsible to 76px) holds the wordmark, the modes (Home, Framework User, Developer User), Advice table, About, How to use, GitHub and Licence, and two full-width pills at the bottom. On small screens it becomes a top bar with a menu button that opens the same rail as a sheet.
- The main area is a warm off-white canvas with one centred task per view, on a white card.
- Depth comes from tone and soft shadow, not lines. Cards use large radii (28px; 32px for the main task card). Every button is a fully rounded pill, at least 44px tall.

## Colour

| Token | Value | Use |
|---|---|---|
| primary | #A8E6C1 | The main action only, always with a black label. |
| link | #0B6B3A | Text links, the location label and focus rings. |
| canvas, surface, chip | #FAF9F9, #FFFFFF, #F2F0F0 | Background, cards, secondary pills and unselected options. |
| selected, ring | #E6F6EC, #2E8B57 | A chosen option: tinted fill and a 2px inner ring, with a check mark. |
| ink, ink-muted, ink-quiet | #1F1F1F, #444746, #6B6B6B | Text. |
| tier 1, 2, 3 | #2E8B57, #1E6B45, #0F4D33 | Tier marks. The number of raised bars carries the level, so colour is never the only signal. |
| error, warning | #B3261E, #7A4A00 | Developer User checks. |

Every text and background pair in use meets WCAG AA contrast.

## Type

Google Sans Flex (SIL OFL 1.1), bundled. The result name 46/52 (smaller on phones), page titles 36/44 at weight 320, headings 28/36 at 350, large body 18/27, body 16/24, buttons 15/20 at 500, small labels 14/20. The names under the risk bars and the path stops are 13/17, because the same words appear in full beside them. No capitals for labels, no letter spacing, no italics.

## Main views

- **Risk bars**: one bar per criterion, always in the same order. Only the bar whose answer changed moves. The highest bars have a filled number, so colour is not the only signal.
- **Prototype drawings**: one simple line drawing per type (M1 to M5), in the design tokens. A type without a drawing shows its name only.
- **Approval path**: a stop with a check is a pill with its code; a stop without one is a small ring. Under 1280px wide, the line shows the place and the Previous and Next buttons move along it.
- **What if**: two columns in a fixed order. A part that differs has a tint, a ring and the word "Changed"; the others say "Same".
- **Advice table**: the chosen cell has a ring; its row and column have a tint. Under 768px wide, one tier shows at a time.
- **Print**: one page, black on white, with the draft notice first.

## Motion

Motion explains a change. It lasts 150 to 350ms, is eased, and moves only transform and opacity (tints and rings also fade).

- Step changes: the old screen fades out, then the new one fades in from the direction of travel.
- Risk bars: only the changed bar grows or shrinks. The tier name and reason cross-fade in place.
- The path, What if and the advice table change in place, with no movement.
- With reduced motion turned on, nothing moves.
