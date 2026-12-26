import { test } from "node:test";
import assert from "node:assert/strict";
import { app } from "./server.js";
test("short link lifecycle", async (t) => {
  const server = app(":memory:").listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const call = (path, method = "GET", url) =>
    fetch("http://127.0.0.1:" + server.address().port + path, {
      method,
      redirect: "manual",
      headers: { "X-Snap": "1" },
      body: url && JSON.stringify({ url, alias: "demo" }),
    });
  const url = "https://example.org/path?q=1";
  assert.equal((await call("/api", "POST", "javascript:void(0)")).status, 400);
  assert.equal((await call("/api", "POST", url)).status, 201);
  assert.equal((await call("/api", "POST", url)).status, 409);
  const r = await call("/s/demo");
  assert.equal(r.status, 302);
  assert.equal(r.headers.get("location"), url);
  assert.equal((await (await call("/api")).json())[0].hits, 1);
  await call("/api/demo", "DELETE");
  assert.equal((await call("/s/demo")).status, 404);
});
