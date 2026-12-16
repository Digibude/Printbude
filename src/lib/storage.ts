import { mkdir, writeFile, readFile, copyFile } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";

// Lokale Ablage. Für Produktion auf S3/R2 umstellen (siehe Roadmap), Schnittstelle bleibt gleich.
const root = path.resolve(process.env.UPLOAD_DIR || "./uploads");

export const MAX_UPLOAD_BYTES = 100 * 1024 * 1024;
export const ALLOWED_EXT = [".pdf", ".jpg", ".jpeg", ".png", ".tif", ".tiff", ".ai", ".eps", ".svg", ".zip"];

export function safeName(name: string) {
  return name.normalize("NFKD").replace(/[^\w.\-]+/g, "_").slice(-120);
}

export async function saveFile(orderId: string, originalName: string, data: Buffer) {
  const dir = path.join(root, orderId);
  await mkdir(dir, { recursive: true });
  const stored = `${randomBytes(8).toString("hex")}-${safeName(originalName)}`;
  await writeFile(path.join(dir, stored), data);
  return stored;
}

export async function readStoredFile(orderId: string, stored: string) {
  const p = path.join(root, orderId, path.basename(stored));
  return readFile(p);
}

export async function copyStoredFile(fromOrderId: string, stored: string, toOrderId: string) {
  const dir = path.join(root, toOrderId);
  await mkdir(dir, { recursive: true });
  const target = `${randomBytes(8).toString("hex")}-${stored.replace(/^[0-9a-f]{16}-/, "")}`;
  await copyFile(path.join(root, fromOrderId, path.basename(stored)), path.join(dir, target));
  return target;
}
