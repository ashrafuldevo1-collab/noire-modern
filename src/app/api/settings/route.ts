import { db } from "@/lib/db";
import { isDbUnavailable, jsonOk } from "@/lib/api-utils";
import { DEMO_SETTINGS } from "@/lib/demo-data";

export async function GET() {
  try {
    let settings = await db.websiteSettings.findUnique({ where: { id: "main" } });
    if (!settings) {
      settings = await db.websiteSettings.create({ data: { id: "main" } });
    }
    return jsonOk({ settings });
  } catch (err) {
    if (isDbUnavailable(err)) {
      // No database on this deployment — serve bundled demo content.
      return jsonOk({ settings: DEMO_SETTINGS });
    }
    throw err;
  }
}
