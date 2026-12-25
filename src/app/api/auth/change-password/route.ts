import type { NextRequest } from "next/server";

import { manejarChangePassword } from "@/lib/auth-bff";

export async function POST(request: NextRequest) {
  return manejarChangePassword(request);
}