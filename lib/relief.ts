// Turns a picture into a height grid for the photo-to-3D preview. Runs only in the browser.
export type HeightMap = { heights: Float32Array; cols: number; rows: number };

export function imageToHeights(
  source: CanvasImageSource,
  width: number,
  height: number,
  maxSide = 200,
): HeightMap {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  const cols = Math.max(8, Math.round(width * scale));
  const rows = Math.max(8, Math.round(height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("No se pudo leer la imagen");
  ctx.drawImage(source, 0, 0, cols, rows);
  const px = ctx.getImageData(0, 0, cols, rows).data;
  const heights = new Float32Array(cols * rows);
  let min = 1;
  let max = 0;
  for (let i = 0; i < heights.length; i++) {
    const r = px[i * 4] ?? 0;
    const g = px[i * 4 + 1] ?? 0;
    const b = px[i * 4 + 2] ?? 0;
    const a = (px[i * 4 + 3] ?? 255) / 255;
    const v = ((0.299 * r + 0.587 * g + 0.114 * b) / 255) * a;
    heights[i] = v;
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const range = max - min || 1;
  for (let i = 0; i < heights.length; i++) heights[i] = ((heights[i] ?? 0) - min) / range;
  return { heights, cols, rows };
}

/** Box-blur passes soften noise so the relief looks printable. */
export function smoothHeights(map: HeightMap, passes: number): HeightMap {
  let src = map.heights;
  const { cols, rows } = map;
  for (let p = 0; p < passes; p++) {
    const out = new Float32Array(src.length);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        let sum = 0;
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            const yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= cols || yy >= rows) continue;
            sum += src[yy * cols + xx] ?? 0;
            n++;
          }
        }
        out[y * cols + x] = sum / n;
      }
    }
    src = out;
  }
  return { heights: src, cols, rows };
}
