import type { NextRequest } from "next/server";

import { manejarRefresh } from "@/lib/auth-bff";

export async function POST(request: NextRequest) {
  return manejarRefresh(request);
}