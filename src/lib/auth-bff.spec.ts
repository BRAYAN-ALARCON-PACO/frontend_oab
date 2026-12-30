import assert from "node:assert/strict";
import { mock, test } from "node:test";

import { NextRequest } from "next/server";

import { manejarRefresh } from "@/lib/auth-bff";

test("manejarRefresh responde 401 sin cookie refresh y no llama al backend", async () => {
  const fetchMock = mock.fn(async () => {
    throw new Error("fetch no debería ejecutarse");
  });
  const anterior = global.fetch;
  global.fetch = fetchMock as typeof fetch;

  try {
    const request = new NextRequest("http://localhost/api/auth/refresh", {
      method: "POST",
    });
    const response = await manejarRefresh(request);
    const body = (await response.json()) as { message?: string };

    assert.equal(response.status, 401);
    assert.equal(body.message, "No autorizado");
    assert.equal(fetchMock.mock.callCount(), 0);
  } finally {
    global.fetch = anterior;
  }
});