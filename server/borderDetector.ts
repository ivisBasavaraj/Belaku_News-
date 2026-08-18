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

const BLACK_PIXEL_LIMIT = 105;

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

function longestDarkRun(
  pixels: Uint8ClampedArray,
  width: number,
  start: number,
  end: number,
  fixed: number,
  horizontal: boolean
): number {
  let longest = 0;
  let current = 0;
  for (let value = start; value < end; value++) {
    const x = horizontal ? value : fixed;
    const y = horizontal ? fixed : value;
    const offset = (y * width + x) * 4;
    const isDark =
      pixels[offset] < BLACK_PIXEL_LIMIT &&
      pixels[offset + 1] < BLACK_PIXEL_LIMIT &&
      pixels[offset + 2] < BLACK_PIXEL_LIMIT;
    current = isDark ? current + 1 : 0;
    longest = Math.max(longest, current);
  }
  return longest;
}

function uniqueSorted(values: number[], minimumGap: number): number[] {
  return values.sort((a, b) => a - b).reduce<number[]>((result, value) => {
    if (!result.length || value - result[result.length - 1] >= minimumGap) result.push(value);
    return result;
  }, []);
}

/**
 * Finds article rectangles from printed rules. Text is deliberately ignored:
 * a rule must be a long uninterrupted black run, which prevents paragraphs and
 * photos from being treated as boundaries.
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

  // Detect full-height/near-full-height dividers. Page margins are boundaries
  // even when the printed outer rule is absent.
  const verticalCandidates: number[] = [];
  for (let x = Math.round(width * 0.04); x < width * 0.96; x++) {
    if (longestDarkRun(pixels, width, 0, height, x, false) >= height * 0.32) {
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

    // A horizontal rule must cross most of this column. Sampling one row at a
    // time also catches one- or two-pixel rules in a high-resolution PDF render.
    const rows: number[] = [];
    for (let y = 0; y < height; y++) {
      if (longestDarkRun(pixels, width, left, right, y, true) >= columnWidth * 0.68) rows.push(y);
    }
    const horizontalRules = groupBands(rows).map((band) => band.center);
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
