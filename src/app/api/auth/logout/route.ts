import type { NextRequest } from "next/server";

import { API_ROUTES } from "@/constants/api";
import { postAuthBff, responseLogoutBff } from "@/lib/auth-bff";

export async function POST(req: NextRequest) {
  await postAuthBff(req, API_ROUTES.auth.logout, {}).catch(() => undefined);
  return responseLogoutBff();
}