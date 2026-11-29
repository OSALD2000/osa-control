import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { loadWorkStates, saveWorkState } from "../lib/work-state.ts";

test("editing a note in automatic mode preserves an existing blocked status", async () => {
  const root = await mkdtemp(join(tmpdir(), "osa-state-"));
  try {
    const file = join(root, "state.json");
    await saveWorkState("codex:one", "blocked", "Waiting", file);
    await saveWorkState("codex:one", "auto", "Waiting for review", file);
    const state = (await loadWorkStates(file))["codex:one"];
    assert.equal(state.status, "blocked");
    assert.equal(state.note, "Waiting for review");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
