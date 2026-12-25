import type { NextRequest } from "next/server";

import { manejarActualizarContacto } from "@/lib/auth-bff";

export async function PATCH(request: NextRequest) {
  return manejarActualizarContacto(request);
}