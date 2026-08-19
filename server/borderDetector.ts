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
): { coverage: number; longestRun: number; longestRunStart: number; longestRunEnd: number } {
  let darkPixels = 0;
  let longestRun = 0;
  let longestRunStart = start;
  let longestRunEnd = start;
  let currentRun = 0;
  let currentRunStart = start;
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
      if (!currentRun) currentRunStart = value;
      currentRun += gap + 1;
      gap = 0;
      if (currentRun > longestRun) {
        longestRun = currentRun;
        longestRunStart = currentRunStart;
        longestRunEnd = value + 1;
      }
    } else if (currentRun && gap < 3) {
      // Join tiny anti-aliased gaps in a printed rule, but never bridge words
      // in a paragraph.
      gap += 1;
    } else {
      currentRun = 0;
      gap = 0;
    }
  }
  return { coverage: darkPixels / Math.max(1, end - start), longestRun, longestRunStart, longestRunEnd };
}

function uniqueSorted(values: number[], minimumGap: number): number[] {
  return values.sort((a, b) => a - b).reduce<number[]>((result, value) => {
    if (!result.length || value - result[result.length - 1] >= minimumGap) result.push(value);
    return result;
  }, []);
}

function isDarkPixel(pixels: Uint8ClampedArray, width: number, x: number, y: number): boolean {
  if (x < 0 || y < 0) return false;
  const offset = (y * width + x) * 4;
  return (
    pixels[offset] < BLACK_PIXEL_LIMIT &&
    pixels[offset + 1] < BLACK_PIXEL_LIMIT &&
    pixels[offset + 2] < BLACK_PIXEL_LIMIT
  );
}

/** True when a horizontal rule genuinely joins a vertical column rule. */
function touchesVerticalRule(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number
): boolean {
  for (let sampleX = x - 2; sampleX <= x + 2; sampleX++) {
    for (let sampleY = y - 2; sampleY <= y + 2; sampleY++) {
      if (
        isDarkPixel(pixels, width, sampleX, sampleY) &&
        isDarkPixel(pixels, width, sampleX, sampleY - 5) &&
        isDarkPixel(pixels, width, sampleX, sampleY + 5) &&
        sampleY - 5 >= 0 &&
        sampleY + 5 < height
      ) {
        return true;
      }
    }
  }
  return false;
}

function isThinPrintedRule(band: LineBand, pageHeight: number): boolean {
  // The ±2px sampling used to preserve anti-aliased 1–2px rules expands their
  // detected band to roughly 5–7px.  Image frames are materially thicker and
  // must not split a surrounding article into fake regions.
  const sampledThickness = band.end - band.start + 1;
  return sampledThickness <= Math.max(8, Math.round(pageHeight * 0.006));
}

/**
 * A photo can be enclosed by the same thin rules used between stories.  It is
 * not, however, an article unless it contains a meaningful block of printed
 * text.  Require several text-like rows so a framed photo below a story does
 * not become its own clickable hotspot.
 */
function hasArticleText(
  pixels: Uint8ClampedArray,
  pageWidth: number,
  left: number,
  right: number,
  top: number,
  bottom: number
): boolean {
  const regionWidth = right - left;
  const textRows: number[] = [];

  for (let y = top + 2; y < bottom - 2; y++) {
    const { coverage, longestRun } = lineStrength(pixels, pageWidth, left + 2, right - 2, y, true);
    // Body text produces repeated, moderately inked rows with word-sized
    // gaps. Full-width rules and large solid areas are deliberately excluded.
    if (coverage >= 0.035 && coverage <= 0.42 && longestRun >= regionWidth * 0.08 && longestRun <= regionWidth * 0.78) {
      textRows.push(y);
    }
  }

  const textBands = groupBands(textRows);
  return textBands.length >= 4;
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
    // An image frame has a short vertical edge. A real column divider spans
    // most of the page (even allowing for horizontal article separators).
    if (strength.coverage >= 0.45 && strength.longestRun >= height * 0.55) {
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
    const leftDivider = column > 0 ? dividers[column - 1] : undefined;
    const rightDivider = column < dividers.length ? dividers[column] : undefined;

    // A horizontal border must cross most of its own column. Check a 5px band:
    // thin lines otherwise land between pixel rows after a PDF is rendered.
    const rows: number[] = [];
    for (let y = 0; y < height; y++) {
      let strongest = { coverage: 0, longestRun: 0, longestRunStart: left, longestRunEnd: left };
      for (let offset = -2; offset <= 2; offset++) {
        const sampleY = y + offset;
        if (sampleY < 0 || sampleY >= height) continue;
        const strength = lineStrength(pixels, width, left, right, sampleY, true);
        if (strength.longestRun > strongest.longestRun) strongest = strength;
      }
      const beginsAtColumnEdge = strongest.longestRunStart <= left + columnWidth * 0.03;
      const endsAtColumnEdge = strongest.longestRunEnd >= right - columnWidth * 0.03;
      // A horizontal article boundary must join a real vertical column divider
      // where that column has one. Outer page edges have no printed divider,
      // so a single inner-side intersection is sufficient.
      const joinsVerticalDivider =
        (leftDivider !== undefined && touchesVerticalRule(pixels, width, height, leftDivider, y)) ||
        (rightDivider !== undefined && touchesVerticalRule(pixels, width, height, rightDivider, y));
      // A photo's frame can be black and thin, but it is inset from at least
      // one column edge. Only a near full-width rule may split an article.
      if (
        strongest.coverage >= 0.72 &&
        strongest.longestRun >= columnWidth * 0.88 &&
        beginsAtColumnEdge &&
        endsAtColumnEdge &&
        joinsVerticalDivider
      ) rows.push(y);
    }
    // Ignore thick black image/photo frames. Only thin printed separator rules
    // may be used as an article boundary.
    const horizontalRules = groupBands(rows)
      .filter((band) => isThinPrintedRule(band, height))
      .map((band) => band.center);
    const boundaries = uniqueSorted([0, ...horizontalRules, height], height * 0.025);

    const columnRegions: Array<{ top: number; bottom: number; hasText: boolean }> = [];
    for (let i = 0; i < boundaries.length - 1; i++) {
      const top = boundaries[i] + (i ? 2 : 0);
      const bottom = boundaries[i + 1] - (i < boundaries.length - 2 ? 2 : 0);
      const articleHeight = bottom - top;
      // Avoid page headers/footers and tiny cells caused by decorative rules.
      if (articleHeight < height * 0.055 || (top < height * 0.055 && bottom < height * 0.18)) continue;
      columnRegions.push({
        top,
        bottom,
        hasText: hasArticleText(pixels, width, left, right, top, bottom)
      });
    }

    for (let i = 0; i < columnRegions.length; i++) {
      const region = columnRegions[i];
      if (!region.hasText) {
        // A common newspaper layout puts a lead photo above the article body.
        // Do not create a hotspot for that photo; expand the following text
        // article upward so its clipping and clickable area include the image.
        const next = columnRegions[i + 1];
        if (next?.hasText) next.top = region.top;
        continue;
      }

      const articleHeight = region.bottom - region.top;
      hotspots.push({
        x: Number(((left / width) * 100).toFixed(2)),
        y: Number(((region.top / height) * 100).toFixed(2)),
        width: Number(((columnWidth / width) * 100).toFixed(2)),
        height: Number(((articleHeight / height) * 100).toFixed(2))
      });
    }
  }

  // Newspaper articles are read top-to-bottom and then left-to-right.
  return hotspots.sort((a, b) => (Math.abs(a.y - b.y) > 1 ? a.y - b.y : a.x - b.x));
}
