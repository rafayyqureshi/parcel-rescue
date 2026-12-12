const test = require("node:test"),
  a = require("node:assert/strict"),
  R = require("../web/engine.js");
const d = { x: 0, y: 0 },
  p = R.parse(
    "x,y,demand\n100,100,5\n102,110,6\n101,103,3\n700,220,5\n699,200,3",
  );
for (let mode of ["savings", "nearest"])
  test(mode + " preserves each visit and capacity", () => {
    const q = R.solve(p, d, 12, mode);
    a.deepEqual(
      q.routes
        .flat()
        .map((x) => x.id)
        .sort(),
      [1, 2, 3, 4, 5],
    );
    a.ok(q.routes.every((r) => R.load(r) <= 12));
    a.equal(q.total, R.cost(q.routes, d));
  });
test("rejects bad rows and insufficient capacity", () => {
  a.throws(() => R.parse("x,y,demand\n2,20,NaN"));
  a.throws(() => R.solve(p, d, 1));
});
test("closed tours include depot", () =>
  a.equal(R.length([{ x: 60, y: 80 }], d), 10));
test("2-opt does not worsen a crossed route", () =>
  a.ok(R.length(R.improve(p, d), d) <= R.length(p, d)));
