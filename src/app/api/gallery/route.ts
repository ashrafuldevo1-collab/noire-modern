import { db } from "@/lib/db";
import { isDbUnavailable, jsonOk } from "@/lib/api-utils";
import { DEMO_GALLERY } from "@/lib/demo-data";

export async function GET() {
  try {
    const images = await db.gallery.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    return jsonOk({ images });
  } catch (err) {
    if (isDbUnavailable(err)) {
      return jsonOk({ images: DEMO_GALLERY });
    }
    throw err;
  }
}
