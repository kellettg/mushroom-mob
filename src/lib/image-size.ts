import { readFileSync } from "node:fs";
import { join } from "node:path";

export function imageSize(publicPath: string): { width: number; height: number } | null {
  if (!publicPath.startsWith("/")) return null;
  const file = join(process.cwd(), "public", publicPath);
  let data: Buffer;
  try {
    data = readFileSync(file);
  } catch {
    return null;
  }
  if (data[0] === 0xff && data[1] === 0xd8) {
    let i = 2;
    while (i < data.length - 8) {
      if (data[i] !== 0xff) {
        i += 1;
        continue;
      }
      const marker = data[i + 1];
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        return { height: data.readUInt16BE(i + 5), width: data.readUInt16BE(i + 7) };
      }
      if (marker === 0xd8 || marker === 0xd9) {
        i += 2;
        continue;
      }
      const length = data.readUInt16BE(i + 2);
      i += 2 + length;
    }
  }
  if (data.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") {
    return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
  }
  return null;
}

export function isTwoByThree(publicPath: string): boolean {
  const size = imageSize(publicPath);
  if (!size || size.height <= size.width) return false;
  return Math.abs(size.width / size.height - 2 / 3) < 0.03;
}
