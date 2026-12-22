import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import * as core from "../lib/core/index.js";
import * as parsers from "../lib/parsers/index.js";
import { defaultOptions } from "../lib/options.js";

const require = createRequire(import.meta.url);
const template = "<span>测试文案</span>";
const cases = [
  ["TSX", "transformScript", "const view = " + template],
  ["Vue", "processVueFile", `<template>${template}</template>`],
  ["Angular", "processAngularFile", template, "app.component.html"],
  ["Svelte", "processSvelteFile", template],
  ["Ember", "processEmberFile", template],
  ["Marko", "processMarkoFile", template]
];

for (const [format, api] of [
  ["ESM", { ...core, ...parsers }],
  [
    "CommonJS",
    {
      ...require("../cjs/core/index.cjs"),
      ...require("../cjs/parsers/index.cjs")
    }
  ]
]) {
  for (const [name, method, input, ...args] of cases) {
    test(`${format} rewrites ${name}`, () => {
      const options = {
        ...defaultOptions,
        rewrite: true,
        autoTranslate: false
      };
      const { changed, code } = api[method](input, options, ...args);
      assert.equal(changed, true);
      assert.doesNotMatch(code, /测试文案/);
    });
  }
}
