import sharp from "sharp";

export const OUTPUT_WIDTH = 960;
export const OUTPUT_HEIGHT = 540;

/**
 * Verpixelt ein Bild: auf Blockgrösse verkleinern, dann ohne Glättung hochskalieren.
 * pixelSize 1 = scharf. Ausgabe immer 960 × 540 WebP.
 */
export async function pixelate(input: Buffer, pixelSize: number): Promise<Buffer> {
  const base = sharp(input).resize(OUTPUT_WIDTH, OUTPUT_HEIGHT, { fit: "cover" });
  if (pixelSize <= 1) return base.webp({ quality: 82 }).toBuffer();

  const small = await base
    .resize(Math.ceil(OUTPUT_WIDTH / pixelSize), Math.ceil(OUTPUT_HEIGHT / pixelSize), { fit: "fill" })
    .raw()
    .toBuffer({ resolveWithObject: true });

  return sharp(small.data, { raw: small.info })
    .resize(small.info.width * pixelSize, small.info.height * pixelSize, { kernel: "nearest" })
    .extract({ left: 0, top: 0, width: OUTPUT_WIDTH, height: OUTPUT_HEIGHT })
    .webp({ quality: 82 })
    .toBuffer();
}
