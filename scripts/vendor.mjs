// Copies GSAP + ScrollTrigger into assets/js/vendor so the site works offline and when opened from disk.
// Usage: node scripts/vendor.mjs   (run automatically by `npm run build`)
import { copyFileSync, mkdirSync } from 'node:fs';

mkdirSync('assets/js/vendor', { recursive: true });
for (const f of ['gsap.min.js', 'ScrollTrigger.min.js']) copyFileSync(`node_modules/gsap/dist/${f}`, `assets/js/vendor/${f}`);
console.log('vendor: gsap + ScrollTrigger copied');
