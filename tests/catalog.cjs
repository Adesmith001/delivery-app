const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");
const path = require("node:path");
require.extensions[".jpg"] = (module, filename) => {
  module.exports = filename;
};
const filename = path.resolve("lib/catalog.ts");
const catalog = new Module(filename, module);
catalog.filename = filename;
catalog.paths = module.paths;
catalog._compile(
  ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
  filename
);
const { products, subtotal, lineTotal, deliveryFee, stageAt, money } =
  catalog.exports;
assert.equal(products.filter((p) => p.department === "Restaurant").length, 10);
assert.equal(products.filter((p) => p.department === "Supermarket").length, 14);
const meal = { key: "m0", product: products[0], quantity: 1, extra: false };
const chips = {
  key: "g0",
  product: products.find((p) => p.id === "g0"),
  quantity: 1,
  extra: false,
};
assert.equal(subtotal([meal, chips]) + deliveryFee, 770000);
assert.equal(money(770000), "₦7,700");
assert.equal(lineTotal({ ...meal, quantity: 2, extra: true }), 1200000);
assert.equal(subtotal([]), 0);
assert.equal(stageAt(1000, 1000), 0);
assert.equal(stageAt(1000, 15000), 1);
assert.equal(stageAt(1000, 28000), 2);
assert.equal(stageAt(1000, 41000), 3);
assert.equal(stageAt(1000, 999999), 3);
assert.equal(stageAt(1000, 0), 0);
console.log(
  "Catalog counts, receipt totals, extras, quantities, and delivery timing passed."
);
