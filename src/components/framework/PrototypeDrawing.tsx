// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Original line drawings, one per prototype type, made for GPF-SB. Decorative:
 * the name and description beside them carry the meaning.
 */
const line = "fill-none stroke-tier-3";
const paper = "fill-surface stroke-tier-3";
const mint = "fill-primary stroke-tier-3";
const soft = "fill-chip";
const dark = "fill-tier-3";

/** The pointer that shows something can be clicked or dragged. */
const Pointer = ({ x, y }: { x: number; y: number }) => (
  <path transform={`translate(${x} ${y})`} d="M0 0 L0 25 L6.5 19 L11 28.5 L16 26 L11.5 17 L20 16.5 Z" className="fill-ink stroke-surface" strokeWidth="2" />
);

const drawings: Record<string, ReactNode> = {
  // A sheet of paper with a hand-drawn screen, and the pencil.
  M1: (
    <>
      <g transform="rotate(-4 105 90)">
        <rect x="42" y="14" width="124" height="152" rx="4" className={paper} />
        <path d="M58 33 C74 31 92 34 118 32" className={line} />
        <path d="M58 47 C84 45 121 48 149 46 C151 62 148 78 150 92 C120 94 88 91 59 93 C57 78 60 62 58 47 Z" className={line} />
        <path d="M59 92 C86 78 120 62 149 47 M59 48 C90 63 119 77 149 91" className={line} strokeWidth="1.5" />
        <path d="M58 107 C82 105 118 109 148 106 M59 120 C78 118 98 121 122 119" className={line} />
        <path d="M59 134 C76 132 92 135 106 133 C108 139 106 146 107 151 C90 153 74 150 60 152 C58 146 60 140 59 134 Z" className={line} />
      </g>
      <g transform="translate(129 146) rotate(-52)">
        <path d="M0 0 L15 -7 L15 7 Z" className={paper} />
        <path d="M0 0 L6 -2.8 L6 2.8 Z" className={dark} />
        <rect x="15" y="-7" width="66" height="14" className={mint} />
        <path d="M81 -7 h9 a5 5 0 0 1 5 5 v4 a5 5 0 0 1 -5 5 h-9 Z" className={paper} />
      </g>
    </>
  ),
  // Two linked screens: a tap on the first leads to the second.
  M2: (
    <>
      <rect x="28" y="16" width="76" height="142" rx="12" className={paper} />
      <rect x="40" y="32" width="52" height="34" rx="4" className={soft} />
      <path d="M40 80 H92 M40 92 H76" className={line} />
      <rect x="40" y="120" width="52" height="22" rx="11" className={mint} />
      <rect x="146" y="16" width="76" height="142" rx="12" className={paper} />
      <circle cx="184" cy="62" r="17" className={mint} />
      <path d="M176 62 L182 68 L193 56" className={line} />
      <path d="M160 96 H208 M168 108 H200" className={line} />
      <path d="M92 131 C122 131 112 62 138 62" className={line} strokeDasharray="5 5" />
      <path d="M131 55 L139 62 L131 69" className={line} />
      <Pointer x={70} y={133} />
    </>
  ),
  // A builder: ready-made blocks on the left, one being dragged into a form.
  M3: (
    <>
      <rect x="20" y="18" width="210" height="144" rx="10" className={paper} />
      <path d="M82 18 V162" className={line} />
      <rect x="33" y="34" width="36" height="22" rx="4" className={mint} />
      <rect x="33" y="66" width="36" height="22" rx="4" className={mint} strokeDasharray="4 4" fillOpacity="0.25" />
      <rect x="33" y="98" width="36" height="22" rx="4" className={mint} />
      <rect x="100" y="34" width="112" height="24" rx="4" className={soft} />
      <path d="M110 46 H150" className={line} />
      <rect x="100" y="68" width="112" height="30" rx="4" className={line} strokeDasharray="5 5" />
      <rect x="100" y="110" width="112" height="24" rx="4" className={soft} />
      <path d="M110 122 H168" className={line} />
      <g transform="rotate(-5 150 86)">
        <rect x="112" y="74" width="84" height="26" rx="4" className={mint} />
        <path d="M122 87 H160" className={line} />
      </g>
      <Pointer x={176} y={92} />
    </>
  ),
  // Program code, and the check it was written to pass.
  M4: (
    <>
      <rect x="24" y="16" width="202" height="104" rx="10" className="fill-tier-3 stroke-tier-3" />
      <g className="fill-none stroke-primary" strokeWidth="5">
        <path d="M42 38 H78 M58 56 H92 M74 74 H128 M58 92 H84" />
      </g>
      <g className="fill-none stroke-surface" strokeWidth="5">
        <path d="M90 38 H146 M104 56 H176 M140 74 H164 M96 92 H122" />
      </g>
      <path d="M125 120 V134" className={line} />
      <rect x="62" y="134" width="126" height="32" rx="16" className={paper} />
      <circle cx="80" cy="150" r="9" className={mint} />
      <path d="M76 150 L79 153 L85 147" className={line} strokeWidth="2" />
      <path d="M100 150 H168" className={line} />
    </>
  ),
  // Our system plugs into a test copy (dashed) of another system.
  M5: (
    <>
      <rect x="18" y="24" width="70" height="136" rx="10" className={paper} />
      <path d="M32 46 H74 M32 62 H62" className={line} />
      <circle cx="37" cy="138" r="4" className={dark} />
      <circle cx="51" cy="138" r="4" className={dark} />
      <rect x="162" y="24" width="70" height="136" rx="10" className={paper} strokeDasharray="6 5" />
      <path d="M176 46 H218 M176 62 H206" className={line} />
      <circle cx="199" cy="138" r="4" className={dark} />
      <circle cx="213" cy="138" r="4" className={dark} />
      <path d="M88 96 H98" className={line} />
      <path d="M98 82 H106 a8 8 0 0 1 8 8 v12 a8 8 0 0 1 -8 8 H98 Z" className={mint} />
      <path d="M114 90 H121 M114 102 H121" className={line} />
      <path d="M150 82 H138 a8 8 0 0 0 -8 8 v12 a8 8 0 0 0 8 8 H150 Z" className={mint} />
      <path d="M150 96 H162" className={line} />
      <path d="M125 66 V56 M112 70 L105 62 M138 70 L145 62" className={line} />
    </>
  ),
};

export function PrototypeDrawing({ id, className }: { id: string; className?: string }) {
  const drawing = drawings[id];
  if (!drawing) return null;
  return (
    <svg viewBox="0 0 250 180" aria-hidden="true" focusable="false" data-drawing={id} className={cn("block h-auto", className)}>
      <g strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {drawing}
      </g>
    </svg>
  );
}
