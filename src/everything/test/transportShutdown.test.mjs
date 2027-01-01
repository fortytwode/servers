import assert from "node:assert/strict";
import test from "node:test";
import { closeTransports } from "../transportShutdown.ts";

test("shutdown closes every map entry and continues after a close failure", async () => {
  const closed = [];
  const logs = [];
  const transports = new Map([
    ["session-one", { close: async () => { closed.push("session-one"); throw new Error("close failed"); } }],
    ["session-two", { close: async () => { closed.push("session-two"); } }],
  ]);
  const logger = console.error;
  console.error = (...args) => logs.push(args);

  try {
    await closeTransports(transports, (sessionId) =>
      sessionId === "session-one" ? "hash-one" : "hash-two",
    );
  } finally {
    console.error = logger;
  }

  assert.deepEqual(closed, ["session-one", "session-two"]);
  assert.equal(transports.size, 0);
  assert.equal(logs.length, 3);
  assert.ok(logs.every((entry) => /hash-one|hash-two/.test(String(entry[0]))));
  assert.ok(!JSON.stringify(logs).includes("session-one"));
  assert.ok(!JSON.stringify(logs).includes("session-two"));
});
