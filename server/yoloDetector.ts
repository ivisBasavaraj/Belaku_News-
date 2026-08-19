import { spawn } from 'child_process';
import { existsSync } from 'fs';
import path from 'path';
import type { ArticleHotspot } from './borderDetector';

export interface YoloDetectionResult {
  hotspots: ArticleHotspot[];
  modelAvailable: boolean;
  modelPath: string;
  message?: string;
}

/**
 * Runs a YOLO model trained with a single `article` class.  A layout model is
 * deliberately used here instead of a generic COCO YOLO model: COCO models do
 * not know what a newspaper article is.
 */
export async function detectArticlesWithYolo(base64Image: string): Promise<YoloDetectionResult> {
  const configuredPath = process.env.YOLO_ARTICLE_MODEL || 'server/models/article-layout.pt';
  const modelPath = path.resolve(configuredPath);
  if (!existsSync(modelPath)) {
    return {
      hotspots: [],
      modelAvailable: false,
      modelPath,
      message: 'YOLO article model is not installed'
    };
  }

  try {
    const worker = path.resolve('server/yoloLayout.py');
    const stdout = await runPythonWorker(worker, modelPath, base64Image);
    // Ultralytics may emit an informational line before the worker response.
    const jsonLine = stdout.trim().split(/\r?\n/).reverse().find((line) => line.trim().startsWith('{'));
    if (!jsonLine) throw new Error('YOLO worker returned no JSON result');
    const result = JSON.parse(jsonLine) as { hotspots?: ArticleHotspot[]; error?: string };
    if (result.error) throw new Error(result.error);

    return {
      hotspots: sanitizeHotspots(result.hotspots || []),
      modelAvailable: true,
      modelPath
    };
  } catch (error) {
    return {
      hotspots: [],
      modelAvailable: true,
      modelPath,
      message: error instanceof Error ? error.message : 'YOLO article detection failed'
    };
  }
}

function runPythonWorker(worker: string, modelPath: string, image: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.env.PYTHON_BIN || 'python',
      [worker, '--model', modelPath, '--confidence', process.env.YOLO_CONFIDENCE || '0.25'],
      { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true }
    );
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => child.kill(), 60_000);
    child.stdout.on('data', (chunk: Buffer) => { stdout += chunk.toString(); });
    child.stderr.on('data', (chunk: Buffer) => { stderr += chunk.toString(); });
    child.on('error', reject);
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(stdout);
      else reject(new Error(stderr || `YOLO worker exited with code ${code}`));
    });
    child.stdin.end(JSON.stringify({ image }));
  });
}

function sanitizeHotspots(boxes: ArticleHotspot[]): ArticleHotspot[] {
  return boxes
    .filter((box) => Number.isFinite(box.x) && Number.isFinite(box.y) && Number.isFinite(box.width) && Number.isFinite(box.height))
    .map((box) => ({
      x: Math.max(0, Math.min(100, Number(box.x.toFixed(2)))),
      y: Math.max(0, Math.min(100, Number(box.y.toFixed(2)))),
      width: Math.max(0.1, Math.min(100, Number(box.width.toFixed(2)))),
      height: Math.max(0.1, Math.min(100, Number(box.height.toFixed(2))))
    }))
    .filter((box) => box.x + box.width <= 100.1 && box.y + box.height <= 100.1)
    .sort((a, b) => (Math.abs(a.y - b.y) > 1 ? a.y - b.y : a.x - b.x));
}
