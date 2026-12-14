import type { NextRequest } from "next/server";

import { API_ROUTES } from "@/constants/api";
import { postAuthBff } from "@/lib/auth-bff";

export async function POST(req: NextRequest) {
  const body: unknown = await req.json().catch(() => ({}));
  return postAuthBff(req, API_ROUTES.auth.refresh, body);
}