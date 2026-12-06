import assert from "node:assert/strict";
import test from "node:test";
process.env.DASHBOARD_TIME_ZONE = "Europe/Berlin";
const { dayKey, shiftDay } = await import("../lib/sessions.ts");

test("session dates use Berlin midnight in winter", () => {
  assert.equal(dayKey(new Date("2026-01-15T22:59:59Z")), "2026-01-15");
  assert.equal(dayKey(new Date("2026-01-15T23:00:00Z")), "2026-01-16");
});

test("session dates use the summer Berlin offset", () => {
  assert.equal(dayKey(new Date("2026-07-15T21:59:59Z")), "2026-07-15");
  assert.equal(dayKey(new Date("2026-07-15T22:00:00Z")), "2026-07-16");
});

test("shifting across February preserves leap day", () => {
  assert.equal(shiftDay("2028-02-28", 1), "2028-02-29");
  assert.equal(shiftDay("2028-03-01", -1), "2028-02-29");
  assert.equal(shiftDay("2027-02-28", 1), "2027-03-01");
});

test("calendar shifting crosses the year boundary in either direction", () => {
  assert.equal(shiftDay("2026-12-31", 1), "2027-01-01");
  assert.equal(shiftDay("2027-01-02", -2), "2026-12-31");
});
