const test = require("node:test"),
  assert = require("node:assert/strict"),
  C = require("../web/core.js");
test("on-route insertion", () => {
  let r = C.dispatch(
    [
      [
        [0, 0],
        [64, 0],
      ],
    ],
    [32, 0],
    [32, 64],
    60,
    2,
  );
  assert.equal(r[0].eta, 1);
  assert.equal(r[0].extra, 0);
  assert.ok(r[0].ok);
});
test("earliest even if late", () => {
  let r = C.dispatch([[[0, 0]], [[32, 0]]], [64, 0], [0, 0], 60, 0.1);
  assert.equal(r[0].id, 1);
  assert.equal(r[0].ok, false);
});
