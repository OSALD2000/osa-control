import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { loadWorkStates, saveWorkState } from "../lib/work-state.ts";

test("an absent work state file loads as empty", async () => {
  const root = await mkdtemp(join(tmpdir(), "osa-state-"));
  try {
    assert.deepEqual(await loadWorkStates(join(root, "missing.json")), {});
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
