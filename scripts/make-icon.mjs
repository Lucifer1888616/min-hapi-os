// Renders the original application icon (build/icon.png) from SVG.
import { chromium } from 'playwright';
const stars = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 - Math.PI / 2; return `<circle cx="${256 + Math.cos(a) * 184}" cy="${256 + Math.sin(a) * 184}" r="17" fill="#2fc4bc"/>`; }).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" rx="96" fill="#06231a"/><circle cx="256" cy="256" r="220" fill="#0f6b47" stroke="#d9ab33" stroke-width="14"/>${stars}
<g fill="none" stroke="#f6dc8a" stroke-width="34" stroke-linecap="round"><ellipse cx="256" cy="180" rx="52" ry="64"/><path d="M256 244V396M178 284H334"/></g></svg>`;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
await page.setContent(`<style>body{margin:0}</style>${svg}`);
await page.screenshot({ path: 'build/icon.png', omitBackground: true });
await browser.close();
