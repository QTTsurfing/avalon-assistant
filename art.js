const paths = {
  down: '<path d="m6 9 6 6 6-6"/>',
  more: '<path d="m9 5 7 7-7 7"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
  x: '<path d="m6 6 12 12M6 18 18 6"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  undo: '<path d="M9 4 3 10l6 6M3 10h11a7 7 0 0 1 7 7v2"/>',
  reset: '<path d="M3 10a9 9 0 1 1 1.6 7M3 4v6h6"/>',
  play: '<path fill="currentColor" stroke-linejoin="round" d="m7 4 12 8-12 8Z"/>',
  pause: '<path stroke-width="4" d="M8 5v14M16 5v14"/>',
  timer: '<circle cx="12" cy="14" r="8"/><path d="M10 2h4m-2 0v4m0 8 3-4m3-2 2-2"/>',
  book: '<path d="M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1q0-5 7-5t7 5v1m-1-15a3.5 3.5 0 0 1 0 6.5M18 14q4 1 4 5v1"/>',
  history: '<path d="M3 10a9 9 0 1 1 1.6 7M3 4v6h6m3-3v6l3 2"/>',
  edit: '<path d="m4 16 13-13 4 4L8 20l-5 1zm10-10 4 4M14 21h7"/>',
  crown: '<path d="M4 17 2 6l6 5 4-8 4 8 6-5-2 11zM5 21h14"/>',
  flag: '<path d="M5 22V4m0 0C11 0 14 7 21 3v11c-7 4-10-3-16 1"/>',
  shield: '<path d="M12 2Q8 5 3.5 5L4 12q.6 6 8 10 7.4-4 8-10l.5-7Q16 5 12 2Z"/><path d="M12 6v12"/>',
  swords: '<path d="m4 20 4-4L20 4v3L10 17M5 13l6 6M20 20l-4-4M13 19l6-6M9 12 4 7V4l7 6m3 3 3 3"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16.5 7.5-3 6-6 3 3-6Z"/>',
  scroll: '<path d="M6 3h12a3 3 0 0 1 3 3v1h-4M7 21h10a2 2 0 0 0 2-2v-2H7a2 2 0 1 0 0 4ZM4 17V5a2 2 0 0 1 2-2m11 14V6a3 3 0 0 1 2-3M8 8h5m-5 4h5"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M7 10V7a5 5 0 1 1 10 0v3m-5 4v3"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  tally: '<path d="M6 3h12v8H6zM9 7l2 2 4-4M4 13l-2 4v4h20v-4l-2-4M3 17h18"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.01"/>',
  shuffle: '<path d="M3 6c8 0 9 12 15 12h3m-3-3 3 3-3 3M3 18c3 0 5-2 6-4m5-5q2-3 4-3h3m-3-3 3 3-3 3"/>'
}
export const icon = (key, size = 19) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${paths[key]}</svg>`

export const crown = `<svg class="crown" aria-hidden="true" viewBox="0 0 48 28">
<path d="M6 21 2 5l12 8L24 2l10 11L46 5l-4 16ZM7 24h34v3H7z" fill="#e9b65e" stroke="#ffdf96" stroke-linejoin="round"/>
<path d="m24 2-1 18H6L2 5l14 11Z" fill="#ffe7a3"/>
<path d="m24 9 3 5-3 4-3-4Z" fill="#7d461b"/>
<g fill="#fff0b7"><circle cx="24" cy="2" r="2"/><circle cx="2" cy="5" r="2"/><circle cx="46" cy="5" r="2"/></g></svg>`

export const insignia = `<svg aria-hidden="true" class="insignia" viewBox="0 0 124 86">
<defs>
  <linearGradient id="blade" x1="0" y1=".1" x2=".8" y2=".9">
    <stop stop-color="#fff2bd"/><stop offset=".48" stop-color="#edcf89"/><stop offset="1" stop-color="#bd8840"/>
  </linearGradient>
  <g id="sword">
    <path d="m62 1 4.4 11-1 44h-6.8l-1-44Z" fill="url(#blade)" stroke="#ffdc8d" stroke-width=".6"/>
    <path d="m62 4 3.1 9-1 40H62Z" fill="#a47435"/>
    <path d="M46 53q6 4 16 3 11 1 16-3l-2 6-12 1v13l2 4-4 6-4-6 2-4V60l-12-1Z" fill="url(#blade)"/>
    <path d="m59 58 3-4 3 4-3 4zm1 6 4-1m-4 5 4-1m-4 5 4-1" fill="#54422b" stroke="#785325" stroke-width=".9"/>
  </g>
  <g id="spray" fill="#d8b776">
    <path d="M10 28Q11 65 49 77Q13 63 10 28"/>
    <path d="M11 38Q2 30 10 17Q14 25 11 38M14 47Q4 45 1 32Q11 36 14 47M19 57Q9 57 4 45Q14 48 19 57M28 66Q17 68 10 57Q23 61 28 66M38 73Q29 78 20 69Q30 68 38 73M53 78Q44 84 32 79Q43 75 53 78"/>
    <path d="M13 43Q11 32 19 28Q18 39 13 43M17 52Q14 44 21 38Q21 48 17 52M23 61Q18 54 24 47Q26 56 23 61M31 68Q26 64 29 55Q33 60 31 68"/>
  </g>
</defs>
<use href="#spray"/><use href="#spray" transform="translate(124) scale(-1 1)"/>
<use href="#sword" transform="rotate(43 62 43)"/><use href="#sword" transform="rotate(-43 62 43)"/>
<path fill="#fce5a4" d="m62 5 2 7 6 2-6 2-2 7-2-7-6-2 6-2zm0 58 1.7 5 5 1.7-5 1.7-1.7 5-1.7-5-5-1.7 5-1.7z"/>
</svg>`

// Fixed engraving with no rule or seat information baked into the artwork.
export function dial() {
  const repeat = (n, shape) => Array.from({ length: n }, (_, i) =>
    `<g transform="rotate(${i * 360 / n})">${shape(i)}</g>`).join('')
  return `<svg class="dial" aria-hidden="true" viewBox="-250 -250 500 500" fill="none">
    <defs>
      <radialGradient id="ink">
        <stop stop-color="#142b44" stop-opacity=".91"/><stop offset=".8" stop-color="#091a30" stop-opacity=".94"/><stop offset="1" stop-color="#142941" stop-opacity=".95"/>
      </radialGradient>
      <linearGradient id="brass" x2=".4" y2="1">
        <stop stop-color="#f3d391"/><stop offset=".38" stop-color="#a87c3d"/><stop offset=".68" stop-color="#836643"/><stop offset="1" stop-color="#e2bc75"/>
      </linearGradient>
    </defs>
    <circle r="238" fill="url(#ink)" stroke="url(#brass)" stroke-width="3"/>
    <g stroke="url(#brass)">
      <circle r="232" stroke-width="1.2"/><circle r="222" opacity=".65"/>
      <circle r="191" stroke-width="1.4"/><circle r="186" opacity=".6"/>
      <circle r="161" opacity=".35"/><circle r="150" opacity=".32" stroke-dasharray="1 4"/>
    </g>
    <g stroke="#ddbc7a" opacity=".7" stroke-width=".9">
      ${repeat(180, i => `<path d="M0 -231v${i % 5 === 0 ? 8 : 4}"/>`)}
    </g>
    <g stroke="#d4b474" stroke-width=".8" opacity=".59">
      ${repeat(36, () => '<path d="m-18-204 18-14 18 14-18 10z"/><path d="m-18-212 18 12 18-12M-18-199l18-12 18 12"/>')}
    </g>
    <g stroke="#d9b779" opacity=".52">
      ${repeat(12, () => '<path d="m0-186 4 10-4 12-4-12Zm-14 13 14 6 14-6"/><path d="m0-176 44 10 42 17"/><circle cy="-176" r="1.7" fill="#fadca1"/>')}
    </g>
    <g stroke="#d3ac6a" stroke-width=".7" opacity=".14">
      ${repeat(8, () => '<path d="M0-161 113.8-113.8 161 0 0-161 -113.8-113.8 -161 0ZM0-161 6-135 0-107 -6-135Z"/>')}
    </g>
  </svg>`
}

export function shield(roman, state, double) {
  const face = state === 'blue' ? icon('check', 24) : state === 'red' ? icon('x', 25) : roman
  return `<span class="badge ${state}">
    <svg class="shield" aria-hidden="true" viewBox="0 0 60 68" fill="none">
      <path d="M30 2C23 7 10 9 3 9l2 26q2 18 25 31 23-13 25-31l2-26C50 9 37 7 30 2Z" fill="var(--enamel)" stroke="currentColor" stroke-width="2"/>
      <path d="M30 7Q22 12 8 13l1.8 21Q11 49 30 60q19-11 20.2-26L52 13Q38 12 30 7Z" stroke="currentColor" opacity=".6" stroke-width=".85"/>
      <path d="M30 7Q22 12 8 13l1.8 21Q11 49 30 60Z" fill="currentColor" opacity=".09"/>
    </svg><b>${face}</b>${double ? '<small>×2</small>' : ''}
  </span>`
}
