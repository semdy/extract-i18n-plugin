import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import axios from "axios";
import * as translators from "../lib/translators/index.js";

const require = createRequire(import.meta.url);
const text = "你好，世界🌏，这是用于校验翻译签名的长文本。";
const options = { appId: "id", appKey: "key", interval: 0 };

// Captured from the previous crypto-js implementation with the same timestamp.
const signatures = {
  BaiduTranslator: "58387622b41f295e78bb9f6d3a5d0c72",
  YoudaoTranslator:
    "5df5a0c5000ef031c9d066611a8270c179a21bdd94f11783919a1e5151b91a80"
};

for (const [format, api, client] of [
  ["ESM", translators, axios],
  ["CommonJS", require("../cjs/translators/index.cjs"), require("axios")]
]) {
  for (const [name, expected] of Object.entries(signatures)) {
    test(`${format} preserves ${name} request signatures`, async t => {
      t.mock.timers.enable({ apis: ["Date"], now: 1700000000123 });
      const post = t.mock.method(client, "post", async () => ({
        data: { trans_result: [], translation: [] }
      }));
      await new api[name](options).translate(text, "zh-cn", "en");
      assert.equal(post.mock.calls[0].arguments[1].sign, expected);
    });
  }
}
