import { db } from "@/lib/db";
import { jsonOk } from "@/lib/api-utils";

export async function GET() {
  let settings = await db.websiteSettings.findUnique({ where: { id: "main" } });
  if (!settings) {
    settings = await db.websiteSettings.create({ data: { id: "main" } });
  }
  return jsonOk({ settings });
}
