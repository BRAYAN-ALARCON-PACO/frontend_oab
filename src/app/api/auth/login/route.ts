import type { NextRequest } from "next/server";

import { manejarLogin } from "@/lib/auth-bff";

export async function POST(request: NextRequest) {
  return manejarLogin(request);
}