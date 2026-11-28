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

test("saving does not overwrite malformed JSON", async () => {
  const root = await mkdtemp(join(tmpdir(), "osa-state-"));
  try {
    const file = join(root, "state.json");
    await writeFile(file, "{incomplete", "utf8");
    await assert.rejects(saveWorkState("codex:one", "done", "", file), SyntaxError);
    assert.equal(await readFile(file, "utf8"), "{incomplete");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("an unknown status leaves the current file intact", async () => {
  const root = await mkdtemp(join(tmpdir(), "osa-state-"));
  try {
    const file = join(root, "state.json");
    await saveWorkState("codex:one", "open", "Follow up", file);
    const original = await readFile(file, "utf8");
    await assert.rejects(saveWorkState("codex:one", "unknown", "", file), /Invalid work status/);
    assert.equal(await readFile(file, "utf8"), original);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("invalid work state rows are filtered individually", async () => {
  const root = await mkdtemp(join(tmpdir(), "osa-state-"));
  try {
    const file = join(root, "state.json");
    const valid = { status: "done", note: "", updatedAt: "2026-08-19T00:00:00Z" };
    await writeFile(file, JSON.stringify({
      "codex:one": valid,
      "unknown:two": valid,
      "claude:three": { ...valid, note: 123 },
      "claude:four": { ...valid, status: "invalid" },
    }), "utf8");
    assert.deepEqual(await loadWorkStates(file), { "codex:one": valid });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
