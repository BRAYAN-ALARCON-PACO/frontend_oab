import { cookies } from "next/headers";

import { ACCESS_TOKEN_COOKIE } from "@/constants/auth";

export async function tokenAccesoDesdeCookies(): Promise<string | undefined> {
  const jar = await cookies();
  const valor = jar.get(ACCESS_TOKEN_COOKIE)?.value;
  return valor && valor.length > 0 ? valor : undefined;
}