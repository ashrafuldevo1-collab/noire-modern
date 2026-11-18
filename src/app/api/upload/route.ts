import { NextRequest } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { jsonError, jsonOk, requireAdmin, enforceRateLimit } from "@/lib/api-utils";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(req: NextRequest) {
  const rl = enforceRateLimit(req, "upload", 30, 60_000);
  if (rl) return rl;

  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return jsonError("Invalid form data", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return jsonError("No file provided", 422);
  }

  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    return jsonError("Only JPG, PNG, WebP or GIF images are allowed", 422);
  }
  if (file.size > MAX_SIZE) {
    return jsonError("Image must be smaller than 5MB", 422);
  }

  // Additional magic-byte sniffing for common image headers
  const buffer = Buffer.from(await file.arrayBuffer());
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8;
  const isPng = buffer[0] === 0x89 && buffer[1] === 0x50;
  const isWebp = buffer.slice(0, 4).toString("ascii") === "RIFF" && buffer.slice(8, 12).toString("ascii") === "WEBP";
  const isGif = buffer.slice(0, 3).toString("ascii") === "GIF";
  if (!isJpeg && !isPng && !isWebp && !isGif) {
    return jsonError("File content is not a valid image", 422);
  }

  const filename = `${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, filename), buffer);

  return jsonOk({ url: `/uploads/${filename}` }, 201);
}
