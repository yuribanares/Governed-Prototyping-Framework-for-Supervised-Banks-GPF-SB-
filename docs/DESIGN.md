# Design notes

These notes record the look and motion choices of version 0.4, so that changes stay consistent.

## Layout

- A white left rail (288px, collapsible to 76px) holds the wordmark, the modes (Home, Framework User, Developer User), About, How to use, GitHub and Licence, and two full-width pills at the bottom. On small screens it becomes a top bar with a menu button that opens the same rail as a sheet.
- The main area is a warm off-white canvas with one centred task per view, on a white card.
- Depth comes from tone and soft shadow, not lines. Cards use large radii (28px; 32px for the main task card; 40px for the result hero). Every control is a fully rounded pill.

## Colour

| Token | Value | Use |
|---|---|---|
| primary | #A8E6C1 | The main action only, always with a black label. |
| link | #0B6B3A | Text links, the location label and focus rings. |
| glow | #C9F2D9 | A soft radial glow behind the task; a little stronger at higher tiers. |
| canvas, surface, chip | #FAF9F9, #FFFFFF, #F2F0F0 | Background, cards, secondary pills and unselected options. |
| selected, ring | #E6F6EC, #2E8B57 | A chosen option: tinted fill and a 2px inner ring, with a check mark. |
| ink, ink-muted, ink-quiet | #1F1F1F, #444746, #6B6B6B | Text. |
| tier 1, 2, 3 | #2E8B57, #1E6B45, #0F4D33 | Tier marks. The number of raised bars carries the level, so colour is never the only signal. |
| error, warning | #B3261E, #7A4A00 | Developer User checks. |

Every text and background pair in use meets WCAG AA contrast.

## Type

Google Sans Flex (SIL OFL 1.1), bundled. Display 36/44 at weight 320, heading 28/36 at 350, body large 17/24, body 15/20, button 14/20 at 500, label 13/17 at 400 or 540. No capitals for labels, no letter spacing, no italics.

## Motion

- Step changes: the old screen fades out with a 10px slide, then the new one fades in from the direction of travel (300ms, ease [0.22, 1, 0.36, 1]).
- Start view: the greeting, then the two cards, 70ms apart, each fading and rising 8px. The result reveals its cards the same way.
- Options: a 1px hover lift; on choosing, the tint and ring fade in and the check scales in with a spring that does not overshoot.
- Tier panel: the number slides in the direction of change, the bars grow with a spring, and the texts cross-fade.
- With reduced motion turned on, nothing moves: only fades remain, and the progress bar is set directly.
