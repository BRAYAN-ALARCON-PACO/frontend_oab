import type { NextRequest } from "next/server";

import { manejarLogout } from "@/lib/auth-bff";

export async function POST(request: NextRequest) {
  return manejarLogout(request);
}