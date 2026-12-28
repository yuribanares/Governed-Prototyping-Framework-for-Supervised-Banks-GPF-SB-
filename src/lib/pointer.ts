// SPDX-License-Identifier: Apache-2.0
// Browsers also send a mouse event when the page changes under a pointer that
// is standing still. Comparing positions tells the two apart; the event's own
// movementX is not reliable, as some browsers report 0 for a first move.

let x = NaN;
let y = NaN;
let moved = false;

window.addEventListener(
  "mousemove",
  (e) => {
    moved = e.clientX !== x || e.clientY !== y;
    x = e.clientX;
    y = e.clientY;
  },
  { capture: true, passive: true },
);

/** Inside a mousemove handler: whether the pointer itself moved. */
export const pointerMoved = () => moved;
