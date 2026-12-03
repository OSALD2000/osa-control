import assert from "node:assert/strict";
import test from "node:test";
process.env.DASHBOARD_TIME_ZONE = "Europe/Berlin";
const { dayKey, shiftDay } = await import("../lib/sessions.ts");

test("session dates use Berlin midnight in winter", () => {
  assert.equal(dayKey(new Date("2026-01-15T22:59:59Z")), "2026-01-15");
  assert.equal(dayKey(new Date("2026-01-15T23:00:00Z")), "2026-01-16");
});
