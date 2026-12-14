import type { NextRequest } from "next/server";

import { getMeBff } from "@/lib/auth-bff";

export async function GET(req: NextRequest) {
  return getMeBff(req);
}