import { createCanvas, loadImage } from 'canvas';

export interface ArticleHotspot {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface LineBand {
  start: number;
  end: number;
  center: number;
}

// PDF rendering anti-aliases thin black rules to dark grey.  A stricter value
// misses those rules; text is filtered by line length rather than shade alone.
const BLACK_PIXEL_LIMIT = 155;

function groupBands(values: number[]): LineBand[] {
  if (!values.length) return [];

  const bands: LineBand[] = [];
  let start = values[0];
  let end = start;
  for (const value of values.slice(1)) {
    if (value <= end + 2) {
      end = value;
      continue;
    }
    bands.push({ start, end, center: Math.round((start + end) / 2) });
    start = value;
    end = value;
  }
  bands.push({ start, end, center: Math.round((start + end) / 2) });
  return bands;
}

function lineStrength(
  pixels: Uint8ClampedArray,
  width: number,
  start: number,
  end: number,
  fixed: number,
  horizontal: boolean
): { coverage: number; longestRun: number } {
  let darkPixels = 0;
  let longestRun = 0;
  let currentRun = 0;
  let gap = 0;
  for (let value = start; value < end; value++) {
    const x = horizontal ? value : fixed;
    const y = horizontal ? fixed : value;
    const offset = (y * width + x) * 4;
    const isDark =
      pixels[offset] < BLACK_PIXEL_LIMIT &&
      pixels[offset + 1] < BLACK_PIXEL_LIMIT &&
      pixels[offset + 2] < BLACK_PIXEL_LIMIT;
    if (isDark) {
      darkPixels += 1;
      currentRun += gap + 1;
      gap = 0;
      longestRun = Math.max(longestRun, currentRun);
    } else if (currentRun && gap < 3) {
      // Join tiny anti-aliased gaps in a printed rule, but never bridge words
      // in a paragraph.
      gap += 1;
    } else {
      currentRun = 0;
      gap = 0;
    }
  }
  return { coverage: darkPixels / Math.max(1, end - start), longestRun };
}

function uniqueSorted(values: number[], minimumGap: number): number[] {
  return values.sort((a, b) => a - b).reduce<number[]>((result, value) => {
    if (!result.length || value - result[result.length - 1] >= minimumGap) result.push(value);
    return result;
  }, []);
}

function isThinPrintedRule(band: LineBand, pageHeight: number): boolean {
  // The ±2px sampling used to preserve anti-aliased 1–2px rules expands their
  // detected band to roughly 5–7px.  Image frames are materially thicker and
  // must not split a surrounding article into fake regions.
  const sampledThickness = band.end - band.start + 1;
  return sampledThickness <= Math.max(8, Math.round(pageHeight * 0.006));
}

/**
 * Finds article rectangles from the black border/rule lines printed on a page.
 * It tolerates anti-aliasing and tiny gaps, while requiring enough ink across a
 * line to reject normal text rows and photo detail.
 */
export async function detectArticleBorders(base64Image: string): Promise<ArticleHotspot[]> {
  if (!base64Image.startsWith('data:image/')) return [];

  const image = await loadImage(base64Image);
  const width = image.width;
  const height = image.height;
  if (width < 300 || height < 300) return [];

  const canvas = createCanvas(width, height);
  const context = canvas.getContext('2d');
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, width, height).data;

  // Detect column dividers. A vertical rule can be interrupted by horizontal
  // rules, so use both ink coverage and its longest continuous section.
  const verticalCandidates: number[] = [];
  for (let x = Math.round(width * 0.04); x < width * 0.96; x++) {
    const strength = lineStrength(pixels, width, 0, height, x, false);
    if (strength.coverage >= 0.28 && strength.longestRun >= height * 0.18) {
      verticalCandidates.push(x);
    }
  }
  const verticalBands = groupBands(verticalCandidates);
  const dividers = uniqueSorted(
    verticalBands.map((band) => band.center).filter((x) => x > width * 0.12 && x < width * 0.88),
    width * 0.14
  );

  const edges = [Math.round(width * 0.01), ...dividers, Math.round(width * 0.99)];
  const hotspots: ArticleHotspot[] = [];

  for (let column = 0; column < edges.length - 1; column++) {
    const left = edges[column] + (column ? 2 : 0);
    const right = edges[column + 1] - (column < edges.length - 2 ? 2 : 0);
    const columnWidth = right - left;
    if (columnWidth < width * 0.12) continue;

    // A horizontal border must cross most of its own column. Check a 5px band:
    // thin lines otherwise land between pixel rows after a PDF is rendered.
    const rows: number[] = [];
    for (let y = 0; y < height; y++) {
      let strongest = { coverage: 0, longestRun: 0 };
      for (let offset = -2; offset <= 2; offset++) {
        const sampleY = y + offset;
        if (sampleY < 0 || sampleY >= height) continue;
        const strength = lineStrength(pixels, width, left, right, sampleY, true);
        if (strength.longestRun > strongest.longestRun) strongest = strength;
      }
      if (strongest.coverage >= 0.48 && strongest.longestRun >= columnWidth * 0.58) rows.push(y);
    }
    // Ignore thick black image/photo frames. Only thin printed separator rules
    // may be used as an article boundary.
    const horizontalRules = groupBands(rows)
      .filter((band) => isThinPrintedRule(band, height))
      .map((band) => band.center);
    const boundaries = uniqueSorted([0, ...horizontalRules, height], height * 0.025);

    for (let i = 0; i < boundaries.length - 1; i++) {
      const top = boundaries[i] + (i ? 2 : 0);
      const bottom = boundaries[i + 1] - (i < boundaries.length - 2 ? 2 : 0);
      const articleHeight = bottom - top;
      // Avoid page headers/footers and tiny cells caused by decorative rules.
      if (articleHeight < height * 0.055 || (top < height * 0.055 && bottom < height * 0.18)) continue;
      hotspots.push({
        x: Number(((left / width) * 100).toFixed(2)),
        y: Number(((top / height) * 100).toFixed(2)),
        width: Number(((columnWidth / width) * 100).toFixed(2)),
        height: Number(((articleHeight / height) * 100).toFixed(2))
      });
    }
  }

  // Newspaper articles are read top-to-bottom and then left-to-right.
  return hotspots.sort((a, b) => (Math.abs(a.y - b.y) > 1 ? a.y - b.y : a.x - b.x));
}
