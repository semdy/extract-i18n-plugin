import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

const require = createRequire(import.meta.url);

test(
  "the built CLI runs directly on Unix",
  { skip: process.platform === "win32" },
  () => {
    const cli = require.resolve("../cjs/cli.cjs");
    const output = execFileSync(cli, ["--version"], { encoding: "utf8" });
    assert.equal(
      output.trim(),
      `current version: ${require("../package.json").version}`
    );
  }
);

test("CommonJS resolves project config and the Webpack loader from different directories", async t => {
  const cwd = process.cwd();
  const dir = mkdtempSync(path.join(tmpdir(), "i18n # 测试 % "));
  t.after(() => {
    process.chdir(cwd);
    rmSync(dir, { recursive: true, force: true });
  });
  process.chdir(dir);
  writeFileSync(
    "extract-i18n.config.mjs",
    'export default { translateKey: "testKey" }'
  );
  const { loadConfig } = require("../cjs/loadConfig.cjs");
  assert.equal((await loadConfig()).translateKey, "testKey");

  const { WebpackPluginI18n } = require("../cjs/index.cjs");
  const rules = [];
  new WebpackPluginI18n().apply({
    hooks: { environment: { tap: (_, run) => run() } },
    options: { module: { rules } }
  });
  const [loader] = rules[0].use;
  assert.equal(loader.options.translateKey, "testKey");
  assert.equal(
    loader.loader,
    require.resolve("../cjs/webpack-i18n-loader.cjs")
  );
});
