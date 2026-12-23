import type { ImageInput } from "@kit/db";

const MAX_BYTES = 4 * 1024 * 1024;

/** Recognises pictures by their first bytes: the name and type sent by a browser can be wrong. */
function imageType(data: Uint8Array): string | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...data.subarray(from, to));
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "image/jpeg";
  if (data[0] === 0x89 && ascii(1, 8) === "PNG\r\n\x1a\n") return "image/png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  return null;
}

/** Returns undefined when no file was chosen, and null when the file is not an acceptable picture. */
export async function readImage(value: FormDataEntryValue | null): Promise<ImageInput | null | undefined> {
  if (!(value instanceof File) || value.size === 0) return undefined;
  if (value.size > MAX_BYTES) return null;
  const data = Buffer.from(await value.arrayBuffer());
  const type = imageType(data);
  return type ? { type, data } : null;
}
