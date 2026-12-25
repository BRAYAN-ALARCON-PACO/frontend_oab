import type { NextRequest } from "next/server";

import { manejarMe } from "@/lib/auth-bff";

export async function GET(request: NextRequest) {
  return manejarMe(request);
}