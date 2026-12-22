import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { formatFile } from "../lib/core/index.js";

test("formatFile uses Prettier defaults without a config", async t => {
  const dir = await mkdtemp(join(tmpdir(), "extract-i18n-"));
  t.after(() => rm(dir, { recursive: true, force: true }));

  const result = await formatFile("const x='hello'", join(dir, "test.ts"));
  assert.equal(result, 'const x = "hello";\n');
});

test("formatFile respects the project's Prettier config", async t => {
  const dir = await mkdtemp(join(tmpdir(), "extract-i18n-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await writeFile(
    join(dir, ".prettierrc"),
    '{"singleQuote":true,"semi":false}'
  );

  const result = await formatFile("const x='hello'", join(dir, "test.ts"));
  assert.equal(result, "const x = 'hello'\n");
});
