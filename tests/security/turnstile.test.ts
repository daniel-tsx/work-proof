import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";

import { createTurnstilePlugin } from "@/lib/security/turnstile";

type Plugin = ReturnType<typeof createTurnstilePlugin>;
type OnRequest = NonNullable<Plugin["onRequest"]>;
type Context = Parameters<OnRequest>[1];

const context = {
  options: { basePath: "/api/auth" },
  logger: { error() {} },
} as unknown as Context;

function request(token?: string) {
  const headers = new Headers({ "x-forwarded-for": "203.0.113.10" });
  if (token) headers.set("x-captcha-response", token);
  return new Request("https://www.cookd.work/api/auth/sign-up/email", {
    method: "POST",
    headers,
  });
}

async function run(plugin: Plugin, token?: string) {
  assert.ok(plugin.onRequest);
  const result = await plugin.onRequest(request(token), context);
  return result?.response;
}

test("Turnstile rejects missing, invalid, wrong-context, and unavailable checks", async (t) => {
  const server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(Buffer.from(chunk));
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8")) as {
      response?: string;
    };

    res.setHeader("content-type", "application/json");
    if (body.response === "valid") {
      res.end(
        JSON.stringify({
          success: true,
          action: "cookd_auth",
          hostname: "www.cookd.work",
        }),
      );
      return;
    }
    if (body.response === "wrong-action") {
      res.end(
        JSON.stringify({
          success: true,
          action: "other_action",
          hostname: "www.cookd.work",
        }),
      );
      return;
    }
    if (body.response === "wrong-hostname") {
      res.end(
        JSON.stringify({
          success: true,
          action: "cookd_auth",
          hostname: "attacker.example",
        }),
      );
      return;
    }
    if (body.response === "test-action") {
      res.end(
        JSON.stringify({
          success: true,
          action: "test",
          hostname: "www.cookd.work",
        }),
      );
      return;
    }
    res.end(JSON.stringify({ success: false, "error-codes": ["invalid-input-response"] }));
  });

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const address = server.address();
  assert.ok(address && typeof address !== "string");

  const plugin = createTurnstilePlugin({
    secretKey: "test-secret",
    allowedHostnames: ["www.cookd.work"],
    siteVerifyURLOverride: `http://127.0.0.1:${address.port}`,
  });

  assert.equal((await run(plugin))?.status, 400);
  assert.equal((await run(plugin, "invalid"))?.status, 403);
  assert.equal((await run(plugin, "wrong-action"))?.status, 403);
  assert.equal((await run(plugin, "wrong-hostname"))?.status, 403);
  assert.equal(await run(plugin, "valid"), undefined);

  const officialTestPlugin = createTurnstilePlugin({
    secretKey: "1x0000000000000000000000000000000AA",
    allowedHostnames: ["www.cookd.work"],
    siteVerifyURLOverride: `http://127.0.0.1:${address.port}`,
  });
  assert.equal(await run(officialTestPlugin, "test-action"), undefined);

  const missingSecret = createTurnstilePlugin({
    secretKey: "",
    allowedHostnames: ["www.cookd.work"],
  });
  assert.equal((await run(missingSecret, "valid"))?.status, 500);

  const outage = createTurnstilePlugin({
    secretKey: "test-secret",
    allowedHostnames: ["www.cookd.work"],
    siteVerifyURLOverride: "http://127.0.0.1:1",
  });
  assert.equal((await run(outage, "valid"))?.status, 500);
});
