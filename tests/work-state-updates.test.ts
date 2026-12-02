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

test("an automatic note starts a new item in open status", async () => {
  const root = await mkdtemp(join(tmpdir(), "osa-state-"));
  try {
    const file = join(root, "nested", "state.json");
    await saveWorkState("claude:first", "auto", "Revisit", file);
    const state = (await loadWorkStates(file))["claude:first"];
    assert.equal(state.status, "open");
    assert.equal(state.note, "Revisit");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("clearing an override preserves other sessions", async () => {
  const root = await mkdtemp(join(tmpdir(), "osa-state-"));
  try {
    const file = join(root, "state.json");
    await saveWorkState("codex:one", "done", "", file);
    await saveWorkState("claude:two", "blocked", "Waiting", file);
    const other = (await loadWorkStates(file))["claude:two"];
    await saveWorkState("codex:one", "auto", "   ", file);
    assert.deepEqual(await loadWorkStates(file), { "claude:two": other });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("work notes are trimmed and bounded before persistence", async () => {
  const root = await mkdtemp(join(tmpdir(), "osa-state-"));
  try {
    const file = join(root, "state.json");
    const note = "x".repeat(280);
    await saveWorkState("codex:one", "open", "  " + note + "extra  ", file);
    const persisted = JSON.parse(await readFile(file, "utf8"));
    assert.equal(persisted["codex:one"].note, note);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
