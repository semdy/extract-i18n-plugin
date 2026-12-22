import path from "node:path";
import fs from "fs-extra";
import { transform } from "esbuild";
import { glob } from "tinyglobby";

const entryPoints = await glob("lib/**/*.js", { onlyFiles: true });
await fs.remove("cjs");

await Promise.all(
  entryPoints.map(async file => {
    const source = await fs.readFile(file, "utf8");
    // Transform in isolation so package.json's "type": "module" doesn't force
    // Node-style default imports for dependencies that expose __esModule.
    const { code } = await transform(source, {
      sourcefile: file,
      format: "cjs",
      platform: "node",
      target: "node14",
      define: { "import.meta.url": "__moduleUrl" },
      banner: source.includes("import.meta.url")
        ? 'const __moduleUrl = require("node:url").pathToFileURL(__filename).href;'
        : ""
    });

    const output = path.relative("lib", file).replace(/\.js$/, ".cjs");
    await fs.outputFile(
      path.join("cjs", output),
      code.replace(/((?:\.{1,2}\/)[^"'`]+?)\.js(?=["'`])/g, "$1.cjs"),
      // Match esbuild.build() executable output for files with a hashbang.
      { mode: code.startsWith("#!") ? 0o755 : 0o644 }
    );
  })
);
