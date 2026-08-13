import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const pdfjs = await import('../node_modules/pdfjs-dist/legacy/build/pdf.mjs');
const workerPath = path.resolve('node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs');
pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(workerPath).href;

const PDF_PATH = path.resolve('src/data/01-08-2026RaichurBelaku.pdf');
const data = new Uint8Array(fs.readFileSync(PDF_PATH));
const pdf = await pdfjs.getDocument({ data }).promise;

console.log('Total pages:', pdf.numPages);

const allPages = [];

for (let i = 1; i <= pdf.numPages; i++) {
  const page = await pdf.getPage(i);
  const viewport = page.getViewport({ scale: 1.0 });
  const textContent = await page.getTextContent();

  const W = viewport.width;
  const H = viewport.height;

  console.log(`\n=== PAGE ${i} === (${Math.round(W)}x${Math.round(H)} pts)`);

  // Group text items by Y position (lines)
  const lines = {};
  for (const item of textContent.items) {
    if (!item.str.trim()) continue;
    const tx = pdfjs.Util.transform(viewport.transform, item.transform);
    const x = Math.round(tx[4]);
    const y = Math.round(tx[5]);
    const yKey = Math.round(y / 8) * 8; // bucket by 8pt rows
    if (!lines[yKey]) lines[yKey] = [];
    lines[yKey].push({ x, y, w: Math.round(item.width), str: item.str, fontSize: Math.round(Math.sqrt(item.transform[0]**2 + item.transform[1]**2)) });
  }

  // Sort lines top to bottom
  const sortedYs = Object.keys(lines).map(Number).sort((a, b) => b - a); // PDF y is bottom-up

  const pageData = { page: i, width: W, height: H, lines: [] };

  for (const y of sortedYs) {
    const lineItems = lines[y].sort((a, b) => a.x - b.x);
    const text = lineItems.map(t => t.str).join(' ');
    const xPct = Math.round((lineItems[0].x / W) * 100);
    const yPct = Math.round(((H - y) / H) * 100);
    const fontSize = lineItems[0].fontSize;
    if (text.trim()) {
      pageData.lines.push({ yPct, xPct, fontSize, text: text.substring(0, 120) });
      if (fontSize >= 10) {
        console.log(`  y:${yPct}% x:${xPct}% fs:${fontSize} | ${text.substring(0, 100)}`);
      }
    }
  }
  allPages.push(pageData);
}

fs.writeFileSync('scripts/pdf_layout.json', JSON.stringify(allPages, null, 2));
console.log('\nLayout saved to scripts/pdf_layout.json');
