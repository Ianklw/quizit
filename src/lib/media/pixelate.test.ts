// @vitest-environment node
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { OUTPUT_HEIGHT, OUTPUT_WIDTH, pixelate } from "./pixelate";

async function gradient(): Promise<Buffer> {
  const width = 400;
  const height = 300;
  const data = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 3;
      data[i] = (x * 255) / width;
      data[i + 1] = (y * 255) / height;
      data[i + 2] = ((x + y) * 255) / (width + height);
    }
  return sharp(data, { raw: { width, height, channels: 3 } })
    .png()
    .toBuffer();
}

/** Grösste Farbabweichung innerhalb des Inneren eines 64er-Blocks (Ränder ausgenommen, wegen WebP). */
async function spreadInsideBlock(webp: Buffer, blockX: number, blockY: number): Promise<number> {
  const { data, info } = await sharp(webp).raw().toBuffer({ resolveWithObject: true });
  let min = 255;
  let max = 0;
  for (let y = blockY * 64 + 12; y < blockY * 64 + 52; y++)
    for (let x = blockX * 64 + 12; x < blockX * 64 + 52; x++) {
      const red = data[(y * info.width + x) * info.channels];
      min = Math.min(min, red);
      max = Math.max(max, red);
    }
  return max - min;
}

describe("pixelate", () => {
  it("liefert immer 960 × 540 WebP", async () => {
    for (const size of [64, 8, 1]) {
      const meta = await sharp(await pixelate(await gradient(), size)).metadata();
      expect(meta).toMatchObject({ format: "webp", width: OUTPUT_WIDTH, height: OUTPUT_HEIGHT });
    }
  });

  it("füllt jeden Block mit einer Farbe, scharf bleibt der Verlauf", async () => {
    const input = await gradient();
    expect(await spreadInsideBlock(await pixelate(input, 64), 3, 2)).toBeLessThanOrEqual(6);
    expect(await spreadInsideBlock(await pixelate(input, 1), 3, 2)).toBeGreaterThan(8);
  });
});
