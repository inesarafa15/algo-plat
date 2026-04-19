import LZString from "lz-string";

export function encodeCode(code: string): string {
  return LZString.compressToEncodedURIComponent(code);
}
export function decodeCode(s: string): string | null {
  try {
    const r = LZString.decompressFromEncodedURIComponent(s);
    return r || null;
  } catch {
    return null;
  }
}
