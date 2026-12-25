const waves = `<circle fill="#ffc567" cx="73" cy="28" r="16"/>
 <path fill="#81b5b6" d="M0 43l17-12 11 3 12-8 24 16 16 2 20-9v14H0"/>
 <path fill="#4fa4b3" d="M0 44h100v56H0z"/>
 <path d="M0 60q24 6 48-2t52-3v45H0" fill="#287789"/>
 <path d="M0 59q22 6 48-2t52-3M8 70l21-2m24-4 25-3M15 51l12-1m18 24 23-2" stroke="#fbf4d4" stroke-width="2" fill="none"/>
 <path d="m33 54 16-29v29m4-20 12 19H53" fill="#fff8dd"/><path fill="#ab573e" d="M29 56h40l-9 6H36z"/>
 <path fill="#406749" d="M0 100V69l16 13 13-2 17 11 7-4 25 13"/>
 <path d="m4 24 6 3 8-7m6-5 5 2 6-6" fill="none" stroke="#294655" stroke-width="2"/>`

const mountain = `<path fill="#f9dfae" d="M0 0h100v100H0z"/><circle fill="#f5a35e" cx="65" cy="29" r="18"/>
 <path d="m0 50 23-17 11 6 9-7 21 12 16-6 20 8v40H0" fill="#b2bab1"/>
 <path d="m0 66 28-21 15 3 35-22 22 13v40H0" fill="#6c9491"/>
 <path d="m0 70 16-5 16-9 30 5 38-18v57H0" fill="#346367"/>
 <path d="M0 70q66 23 100-3v33H0" fill="#89a75d"/>
 <path d="m67 79 14-22 11 19" fill="#254d48"/>
 <path d="M24 84l26-29 22 4 14 23-25 6" fill="#e98e42"/>
 <path d="m22 85 28-31 11 34z" fill="#ffe0a1"/><path d="m36 85 13-23 3 25" fill="#724636"/>
 <path d="M9 78V21l9 18h-4l8 13h-6l10 18-17-3zm11-10 12-28 6 13h-4l7 9-9 6v7" fill="#254a46"/>
 <path d="m24 22 6 3 8-7m6-5 5 2 6-6" fill="none" stroke="#294655" stroke-width="2"/>`

const noodles = `<path d="M0 0h100v100H0z" fill="#f7dbb0"/>
 <path d="M0 50h100v50H0z" fill="#db975b"/>
 <path d="M0 64h100M0 82h100" stroke="#bd6e3e" stroke-width="2"/>
 <ellipse cx="49" cy="80" rx="39" ry="9" fill="#ac613f"/>
 <path d="M10 52Q17 84 49 84t40-32" fill="#faf0d5"/>
 <path d="M16 64q30 18 67 0M21 71q29 15 57 0" stroke="#32798c" stroke-width="3" fill="none"/>
 <ellipse cx="50" cy="50" rx="40" ry="13" fill="#ac5428" stroke="#fff9da" stroke-width="4"/>
 <path d="m64 49 30-41M58 50l26-45" stroke="#663c2a" stroke-width="4"/>
 <path d="M21 53q7-17 29-10T75 52m-50 1q10-13 22-7t24 8m-39 2q3-11 29 1" stroke="#ffd167" stroke-width="3" fill="none"/>
 <ellipse cx="41" cy="43" rx="12" ry="9" fill="#fff9d9"/><circle cx="41" cy="43" r="6" fill="#ffad23"/>
 <path d="M60 48l7-14 14 5-7 11" fill="#406349"/>
 <path d="M29 32C15 20 40 19 28 7m12 21C25 18 53 12 39 2m13 27c-9-7 4-12 1-17" stroke="#fff9df" stroke-width="4" fill="none"/>`

export function stamp(art) {
  return `<svg class="postage" viewBox="0 0 100 100" aria-hidden="true">
    <path fill="#b5dce1" d="M0 0h100v100H0z"/>
    ${art === 'camp' ? mountain : art === 'soup' ? noodles : waves}
    <path fill="none" stroke="#fffdf4" stroke-width="7" stroke-dasharray="4 4" d="M0 0h100v100H0z"/>
    <path fill="none" stroke="#fffdf4" stroke-width="3" d="M4 4h92v92H4z"/>
  </svg>`
}

export const plane = `<svg class="flight" viewBox="0 0 190 86" fill="none" aria-hidden="true">
 <path d="M1 66q39 19 68-4c33-27-5-41-8-22S91 85 143 34" stroke="#467081" stroke-width="1.6" stroke-dasharray="5 6"/>
 <g stroke="#255667" stroke-width="2" stroke-linejoin="round">
 <path d="M127 16 183 3l-15 40-18-15-8 7 2-13z" fill="#fff9e5"/>
 <path d="m144 22 39-19-33 25-8 7z" fill="#9dc3cd"/>
 </g></svg>`

export const brand = `<svg aria-hidden="true" viewBox="0 0 48 48" stroke-width="2.2" stroke="currentColor" fill="none" stroke-linecap="round">
 <rect x="8" y="4" width="32" height="33" rx="8" fill="#fff4cd"/>
 <path d="M9 26h30v6q0 5-6 5H15q-6 0-6-5z" fill="#21617a"/>
 <path d="m14 37-5 7m25-7 5 7m-26-3h22M20 8h8"/>
 <rect x="12" y="12" width="10" height="10" rx="2" fill="#a6cfd6"/>
 <rect x="26" y="12" width="10" height="10" rx="2" fill="#a6cfd6"/>
 <path d="M15 31h1m16 0h1" stroke="#fff0c7" stroke-width="3"/>
</svg>`
