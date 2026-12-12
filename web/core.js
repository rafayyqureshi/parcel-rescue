const Core = (() => {
  function dispatch(routes, pickup, depot, speed, deadline) {
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) / 32,
      options = [];
    routes.forEach((route, id) => {
      let before = 0;
      route.forEach((a, i) => {
        let b = route[i + 1] || depot,
          first = dist(a, pickup),
          extra = first + dist(pickup, b) - dist(a, b),
          eta = ((before + first) * 60) / speed;
        options.push({ id, i, a, b, extra, eta, ok: eta <= deadline });
        before += dist(a, b);
      });
    });
    return options.sort(
      (u, v) =>
        Number(v.ok) - Number(u.ok) ||
        (u.ok ? u.extra - v.extra : u.eta - v.eta) ||
        u.eta - v.eta,
    );
  }
  return { dispatch };
})();
if (typeof module !== "undefined") module.exports = Core;
