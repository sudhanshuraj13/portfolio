import test from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import { chatRoutes } from "../dist/routes/chat.js";

test("chat rejects invalid history and handles missing configuration", async t => {
  const app = Fastify();
  t.after(() => app.close());
  await app.register(chatRoutes, { prefix: "/api/chat" });
  const ask = payload => app.inject({method:"POST", url:"/api/chat", payload});
  const message = "Tell me about Argus";
  assert.equal((await ask({message:" "})).statusCode, 400);
  assert.equal((await ask({message,history:[{role:"system",content:"test"}]})).statusCode, 400);
  assert.equal((await ask({message,history:Array(9).fill({role:"user",content:"test"})})).statusCode, 400);
  const original = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY;
  try {
    const reply = await ask({message});
    assert.equal(reply.statusCode, 503);
    assert.deepEqual(reply.json(), {error:"Assistant unavailable"});
  } finally {
    if (original !== undefined) process.env.GROQ_API_KEY = original;
  }
});
