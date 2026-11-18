import { db } from "@/lib/db";
import { jsonOk } from "@/lib/api-utils";

export async function GET() {
  const images = await db.gallery.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
  return jsonOk({ images });
}
