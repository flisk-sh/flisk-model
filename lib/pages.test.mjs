import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const PORT = 8137;
const at = (path) => fetch(`http://localhost:${PORT}${path}`, { redirect: "manual" });

test("each page has its own path, and ?section= leads there", async (t) => {
  const server = spawn(process.execPath, [fileURLToPath(new URL("../server.mjs", import.meta.url))], { env: { ...process.env, PORT: String(PORT) }, stdio: "pipe" });
  t.after(() => server.kill());
  await new Promise((ready, failed) => { server.stdout.once("data", ready); server.once("exit", () => failed(new Error("the server stopped"))); });
  for (const path of ["/", "/usage", "/billing", "/keys", "/team", "/docs"]) assert.equal((await at(path)).status, 200, path);
  const old = await at("/?section=team&lang=uk");
  assert.deepEqual([old.status, old.headers.get("location")], [301, "/team?lang=uk"]);
});
