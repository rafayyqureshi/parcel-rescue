const Router = (() => {
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) / 20;
  function length(r, d) {
    return (
      r.reduce((s, p, i) => s + dist(i ? r[i - 1] : d, p), 0) +
      (r.length ? dist(r.at(-1), d) : 0)
    );
  }
  function cost(routes, d) {
    return routes.reduce((sum, r) => sum + length(r, d), 0);
  }
  const load = (r) => r.reduce((s, p) => s + p.q, 0);
  function improve(r, d) {
    let best = length(r, d),
      route = r.slice(),
      change = true;
    while (change) {
      change = false;
      for (let i = 0; i < route.length - 1; i++)
        for (let j = i + 1; j < route.length; j++) {
          const alt = [
              ...route.slice(0, i),
              ...route.slice(i, j + 1).reverse(),
              ...route.slice(j + 1),
            ],
            v = length(alt, d);
          if (v < best - 1e-8) {
            best = v;
            route = alt;
            change = true;
          }
        }
    }
    return route;
  }
  function solve(stops, depot, cap, mode = "savings") {
    if (!(cap > 0) || stops.some((p) => p.q <= 0 || p.q > cap))
      throw Error("Vehicle capacity must cover each individual stop.");
    let base = [];
    for (const p of stops) {
      if (!base.length || load(base.at(-1)) + p.q > cap) base.push([]);
      base.at(-1).push(p);
    }
    let routes = [];
    if (mode === "nearest") {
      const pool = stops.slice();
      let loc = depot,
        r = [];
      while (pool.length) {
        const pick = pool
          .filter((p) => p.q + load(r) <= cap)
          .sort((a, b) => dist(loc, a) - dist(loc, b))[0];
        if (!pick) {
          routes.push(r);
          r = [];
          loc = depot;
          continue;
        }
        r.push(pick);
        loc = pick;
        pool.splice(pool.indexOf(pick), 1);
      }
      if (r.length) routes.push(r);
    } else {
      routes = stops.map((s) => [s]);
      let savings = [];
      stops.forEach((a, i) =>
        stops
          .slice(i + 1)
          .forEach((b) =>
            savings.push({
              a,
              b,
              v: dist(a, depot) + dist(b, depot) - dist(a, b),
            }),
          ),
      );
      savings.sort((a, b) => b.v - a.v);
      for (const { a, b } of savings) {
        const x = routes.find((r) => r[0] === a || r.at(-1) === a),
          y = routes.find((r) => r[0] === b || r.at(-1) === b);
        if (!x || !y || x === y || load(x) + load(y) > cap) continue;
        const merged = [
          ...(x[0] === a ? x.slice().reverse() : x),
          ...(y[0] === b ? y : y.slice().reverse()),
        ];
        routes = routes.filter((r) => r !== x && r !== y);
        routes.push(merged);
      }
    }
    if (mode === "savings") routes = routes.map((r) => improve(r, depot));
    routes.sort((a, b) => load(b) - load(a));
    return { base, routes, total: cost(routes, depot), raw: cost(base, depot) };
  }
  function parse(text) {
    const rows = text.trim().split(/\r?\n/);
    if (
      rows.shift().trim().toLowerCase() !== "x,y,demand" ||
      !rows.length ||
      rows.length > 60
    )
      throw Error("Use the x,y,demand header with 1 to 60 rows.");
    return rows.map((line, i) => {
      const cells = line.split(","),
        [x, y, q] = cells.map(Number);
      if (
        cells.length !== 3 ||
        !cells.every((t) => t.trim()) ||
        !(
          x >= 20 &&
          x <= 780 &&
          y >= 20 &&
          y <= 460 &&
          q >= 1 &&
          q <= 12 &&
          Number.isInteger(q)
        )
      )
        throw Error("Check coordinates or demand on line " + (i + 2));
      return { x, y, q, id: i + 1 };
    });
  }
  return { length, solve, parse, cost, load, dist, improve };
})();
if (typeof module !== "undefined") module.exports = Router;
