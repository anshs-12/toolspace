import type { ReactNode } from 'react';

/**
 * Line drawings for the large cards. Decoration only: the tool's name and its line
 * are what identify it, so nothing here pretends to be a screenshot of a feature.
 * They draw in currentColor, so each card tints them with its section's colour.
 */
export const VISUALS: Record<string, ReactNode> = {
  // Three sheets sliding into one
  pages: (
    <svg viewBox="0 0 220 140" className="h-full w-full" aria-hidden="true" fill="none">
      <rect x="18" y="18" width="58" height="76" rx="4" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
      <rect x="30" y="30" width="58" height="76" rx="4" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.5" />
      <rect x="86" y="34" width="58" height="76" rx="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M104 60h22M104 72h22M104 84h14" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M150 72h40" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" strokeDasharray="3 4" />
      <path d="M182 64l8 8-8 8" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),

  // Two sheets parting
  split: (
    <svg viewBox="0 0 120 60" className="h-full w-full" aria-hidden="true" fill="none">
      <rect x="16" y="10" width="34" height="40" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <rect x="70" y="10" width="34" height="40" rx="3" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" />
      <path d="M56 30h8" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="3 3" />
    </svg>
  ),
  // A page getting smaller
  shrink: (
    <svg viewBox="0 0 120 60" className="h-full w-full" aria-hidden="true" fill="none">
      <rect x="18" y="8" width="38" height="44" rx="3" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" />
      <rect x="68" y="18" width="24" height="28" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M60 32h4M70 32h-4" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
    </svg>
  ),
  // Generate: a code being filled in square by square, and the sparks of the ones to come
  generate: (
    <svg viewBox="0 0 220 140" className="h-full w-full" aria-hidden="true" fill="none">
      {[
        [40, 28],
        [92, 28],
        [40, 80],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="32" height="32" rx="5" stroke="currentColor" strokeWidth="1.5" />
          <rect x={x! + 10} y={y! + 10} width="12" height="12" rx="2" fill="currentColor" fillOpacity="0.55" />
        </g>
      ))}
      {[
        [92, 80, 0.6],
        [104, 80, 0.3],
        [116, 92, 0.6],
        [92, 104, 0.3],
        [104, 104, 0.6],
      ].map(([x, y, o]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="8" height="8" rx="1.5" fill="currentColor" fillOpacity={o} />
      ))}
      <rect x="116" y="104" width="8" height="8" rx="1.5" stroke="currentColor" strokeOpacity="0.45" strokeDasharray="2 2" />
      <path d="M170 34v20M160 44h20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M190 72v12M184 78h12" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M160 94v14M153 101h14" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),

  // JSON: the braces a document hangs on, with its keys between them
  braces: (
    <svg viewBox="0 0 220 140" className="h-full w-full" aria-hidden="true" fill="none">
      <path d="M74 24h-6a10 10 0 0 0-10 10v22a10 10 0 0 1-10 10 10 10 0 0 1 10 10v22a10 10 0 0 0 10 10h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M146 24h6a10 10 0 0 1 10 10v22a10 10 0 0 0 10 10 10 10 0 0 0-10 10v22a10 10 0 0 1-10 10h-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M92 56h30M92 70h18M92 84h30" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="198" cy="70" r="9" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
      <path d="M194 70l3 3 6-7" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),

  // Text: a paragraph, with one line picked out
  lines: (
    <svg viewBox="0 0 220 140" className="h-full w-full" aria-hidden="true" fill="none">
      <rect x="34" y="68" width="76" height="16" rx="3" fill="currentColor" fillOpacity="0.14" />
      <path d="M36 40h148M36 58h120M36 76h150M36 94h96M36 112h132" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M36 76h60" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),

  // Encode: the same text in another form
  transform: (
    <svg viewBox="0 0 220 140" className="h-full w-full" aria-hidden="true" fill="none">
      <rect x="22" y="32" width="64" height="76" rx="5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M34 52h34M34 66h26M34 80h34M34 94h18" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M96 70h26" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M116 64l6 6-6 6" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="134" y="32" width="64" height="76" rx="5" stroke="currentColor" strokeWidth="1.5" />
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2].map((col) => (
          <rect key={`${row}-${col}`} x={146 + col * 16} y={46 + row * 16} width="8" height="8" rx="1.5" fill="currentColor" fillOpacity={row % 2 === col % 2 ? 0.55 : 0.2} />
        )),
      )}
    </svg>
  ),

  // Code that starts wherever it likes, and the same code stepped into place
  indent: (
    <svg viewBox="0 0 220 140" className="h-full w-full" aria-hidden="true" fill="none">
      <path d="M22 34h62M38 50h46M22 66h66M52 82h34M22 98h54" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M104 70h16" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M114 64l6 6-6 6" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M140 28v84M158 28v84" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1.5" strokeDasharray="2 5" />
      <path d="M140 34h56M158 50h38M172 66h26M158 82h42M140 98h50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),

  // Three colours over each other, and a pair checked for contrast
  swatch: (
    <svg viewBox="0 0 220 140" className="h-full w-full" aria-hidden="true" fill="none">
      <circle cx="60" cy="58" r="30" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" fill="currentColor" fillOpacity="0.12" />
      <circle cx="88" cy="58" r="30" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" fill="currentColor" fillOpacity="0.14" />
      <circle cx="74" cy="82" r="30" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.16" />
      <rect x="148" y="34" width="50" height="34" rx="4" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
      <rect x="148" y="76" width="50" height="34" rx="4" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.55" />
      <path d="M166 50h14M166 92h14" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="128" cy="71" r="10" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
      <path d="M128 71l3 3 6-7" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),

  // A waveform, with the piece picked out and the rest left behind
  waveform: (
    <svg viewBox="0 0 220 140" className="h-full w-full" aria-hidden="true" fill="none">
      <rect x="60" y="20" width="76" height="100" rx="3" fill="currentColor" fillOpacity="0.08" />
      <path d="M26 66v8" stroke="currentColor" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
      <path d="M38 61v18" stroke="currentColor" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
      <path d="M50 55v30" stroke="currentColor" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
      <path d="M62 48v44" stroke="currentColor" strokeOpacity="0.9" strokeWidth="3" strokeLinecap="round" />
      <path d="M74 57v26" stroke="currentColor" strokeOpacity="0.9" strokeWidth="3" strokeLinecap="round" />
      <path d="M86 51v38" stroke="currentColor" strokeOpacity="0.9" strokeWidth="3" strokeLinecap="round" />
      <path d="M98 44v52" stroke="currentColor" strokeOpacity="0.9" strokeWidth="3" strokeLinecap="round" />
      <path d="M110 53v34" stroke="currentColor" strokeOpacity="0.9" strokeWidth="3" strokeLinecap="round" />
      <path d="M122 60v20" stroke="currentColor" strokeOpacity="0.9" strokeWidth="3" strokeLinecap="round" />
      <path d="M134 49v42" stroke="currentColor" strokeOpacity="0.9" strokeWidth="3" strokeLinecap="round" />
      <path d="M146 55v30" stroke="currentColor" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
      <path d="M158 62v16" stroke="currentColor" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
      <path d="M170 57v26" stroke="currentColor" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
      <path d="M182 64v12" stroke="currentColor" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
      <path d="M60 20v100M136 20v100" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
      <path d="M26 128h168" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),

  // A filmstrip with the middle frame playing, one frame lifted out as a square
  film: (
    <svg viewBox="0 0 220 140" className="h-full w-full" aria-hidden="true" fill="none">
      <rect x="14" y="42" width="150" height="56" rx="6" stroke="currentColor" strokeWidth="1.5" />
      <path d="M26 42v7M44 42v7M62 42v7M80 42v7M98 42v7M116 42v7M134 42v7M150 42v7" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
      <path d="M26 91v7M44 91v7M62 91v7M80 91v7M98 91v7M116 91v7M134 91v7M150 91v7" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
      <path d="M44 54v32M64 54v32M84 54v32M104 54v32M124 54v32M144 54v32" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" />
      <path d="M92 60l16 10-16 10z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" fill="currentColor" fillOpacity="0.1" />
      <path d="M166 70h6" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="3 4" />
      <path d="M172 65l5 5-5 5" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="184" y="38" width="32" height="32" rx="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M196 48l10 6-10 6z" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),

  // Angle brackets around a few lines of code, with one line picked out
  code: (
    <svg viewBox="0 0 220 140" className="h-full w-full" aria-hidden="true" fill="none">
      <path d="M52 40l-26 30 26 30" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M168 40l26 30-26 30" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M76 46h40M76 62h72M76 78h54M76 94h30" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="70" y="72" width="84" height="12" rx="3" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.5" />
      <circle cx="126" cy="46" r="2.5" fill="currentColor" fillOpacity="0.45" />
    </svg>
  ),

  // A page, and the tags it carries into a search result
  markup: (
    <svg viewBox="0 0 220 140" className="h-full w-full" aria-hidden="true" fill="none">
      <rect x="24" y="18" width="96" height="104" rx="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M24 34h96" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" />
      <circle cx="33" cy="26" r="2" fill="currentColor" fillOpacity="0.45" />
      <circle cx="41" cy="26" r="2" fill="currentColor" fillOpacity="0.45" />
      <path d="M36 50h30M36 60h44M36 70h38M36 80h26" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="36" y="92" width="34" height="14" rx="3" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" />
      <path d="M132 40h64M132 54h48M132 68h58M132 82h40M132 96h52" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="3 4" strokeLinecap="round" />
      <path d="M120 70h10" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M125 65l5 5-5 5" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),

  // The same picture at a smaller size
  pixels: (
    <svg viewBox="0 0 220 140" className="h-full w-full" aria-hidden="true" fill="none">
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2, 3].map((col) => (
          <rect
            key={`${row}-${col}`}
            x={26 + col * 20}
            y={22 + row * 20}
            width="14"
            height="14"
            rx="2"
            stroke="currentColor"
            strokeOpacity={0.18 + (row + col) * 0.09}
            strokeWidth="1.5"
          />
        )),
      )}
      <path d="M124 48h32M124 62h32M124 76h32" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="140" y="94" width="46" height="34" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <rect x="150" y="104" width="26" height="14" rx="2" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" />
    </svg>
  ),
  // Two columns of lines, a few marked removed and added
  diff: (
    <svg viewBox="0 0 220 140" className="h-full w-full" aria-hidden="true" fill="none">
      <rect x="14" y="16" width="92" height="108" rx="6" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
      <rect x="114" y="16" width="92" height="108" rx="6" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
      <rect x="15" y="50" width="90" height="12" fill="#f87171" fillOpacity="0.22" />
      <rect x="115" y="50" width="90" height="12" fill="#4ade80" fillOpacity="0.25" />
      <rect x="115" y="80" width="90" height="12" fill="#4ade80" fillOpacity="0.25" />
      <path d="M26 32h52M26 44h38M26 56h56M26 70h44M26 84h30M26 98h50M26 110h34" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M126 32h52M126 44h38M126 56h48M126 70h44M126 86h58M126 98h50M126 110h34" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
};
