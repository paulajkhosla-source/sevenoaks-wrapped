// WCAG contrast check for every text/background pair used in globals.css. AAA = 7:1 (normal), 4.5:1 (large: >=24px, or >=18.66px bold).
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const P = { navy: '#020A58', card: '#081163', white: '#FFFFFF', soft: '#D6DBF5', orange: '#FA4D09', amber: '#FF9A66', okGreen: '#7CF0B0', btnDis: '#2A368F', alertBg: '#2B0F18', limitBg: '#1D1450', orangeLight: '#FF6A2B', peri: '#7C8BFF', line: '#5C6BC0' };
const T = [
  ['body text white on navy', 'white', 'navy', 7], ['soft text on navy', 'soft', 'navy', 7], ['white on card', 'white', 'card', 7], ['soft on card', 'soft', 'card', 7],
  ['amber link/kicker on navy', 'amber', 'navy', 7], ['amber on card (code in demo)', 'amber', 'card', 7], ['success green on navy', 'okGreen', 'navy', 7],
  ['button label navy on orange (19px bold = large)', 'navy', 'orange', 4.5], ['orange big numerals on navy (>=24px)', 'orange', 'navy', 4.5], ['orange big numerals on card (>=24px)', 'orange', 'card', 4.5],
  ['KPI navy on orange gradient, lightest/darkest stop (large bold)', 'navy', 'orange', 4.5], ['KPI navy on lighter gradient stop', 'navy', 'orangeLight', 4.5], ['disabled button white on #2A368F', 'white', 'btnDis', 7], ['alert text white on dark red', 'white', 'alertBg', 7], ['limit alert white', 'white', 'limitBg', 7],
  ['pill navy on white', 'navy', 'white', 7], ['demo banner navy on white', 'navy', 'white', 7],
  ['racketbrief banner copy white on navy', 'white', 'navy', 7], ['racketbrief CTA navy on orange (19px bold = large)', 'navy', 'orange', 4.5], ['racketbrief close white on navy', 'white', 'navy', 7],
  ['NON-TEXT: bar fill orange vs card', 'orange', 'card', 3], ['NON-TEXT: bar fill periwinkle vs card', 'peri', 'card', 3], ['NON-TEXT: input border vs navy', 'line', 'navy', 3],
  ['FOR REFERENCE (not used): white on orange', 'white', 'orange', 0],
];
let fail = 0; for (const [n, f, b, min] of T) { const r = ratio(P[f], P[b]); const ok = r >= min; if (!ok) fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${r.toFixed(2)}:1  (need ${min || 'n/a'})  ${n}`); }
process.exit(fail ? 1 : 0);
