panel(
  "Courier grid",
  "",
  btn("reset", "Reset pickup") +
    btn("cycle", "Next stop") +
    btn("save", "↓  Dispatch plan"),
  "<h2>Pickup window</h2>" +
    slider("deadline", "Deadline", 2, 45, 16) +
    slider("speed", "Fleet speed", 12, 60, 32) +
    stat("Selected courier") +
    '<div id="rank"></div><p class="note">Move the white cross to place a pickup. Dashed lines show the proposed detour. All routes end at the square depot.</p>',
);
let pickup = [582, 307],
  plan,
  offset = 0;
const depot = [466, 250],
  colors = ["#85c8ff", "#ffbf76", "#8af0bb"],
  names = ["Aqua", "Mango", "Mint"],
  fleet = [
    [
      [82, 105],
      [277, 64],
      [364, 185],
      [95, 263],
      [219, 332],
    ],
    [
      [867, 416],
      [753, 331],
      [860, 93],
      [622, 74],
      [580, 178],
    ],
    [
      [143, 423],
      [345, 387],
      [544, 446],
      [680, 317],
      [372, 250],
    ],
  ];
function draw() {
  let routes = fleet.map((r) => r.slice(offset));
  plan = Core.dispatch(
    routes,
    pickup,
    depot,
    +el("speed").value,
    +el("deadline").value,
  );
  let win = plan[0];
  clear();
  for (let i = -6; i < 25; i++)
    line(
      [
        [i * 51, 0],
        [i * 51 + 156, 500],
      ],
      "#192024",
      8,
    );
  for (let i = 0; i < 14; i++)
    line(
      [
        [0, i * 55],
        [960, i * 55 - 225],
      ],
      "#192024",
      7,
    );
  routes.forEach((r, i) => {
    let color = colors[i];
    line([...r, depot], color + "99", 3);
    r.forEach(([x, y], j) => {
      dot(x, y, j ? 8 : 21, "#101316");
      dot(x, y, j ? 5 : 17, color);
      if (!j) label("ABC"[i], x, y + 7, "#171918", 20, "center");
    });
  });
  rect(452, 236, 28, 28, "#efeddb");
  rect(459, 243, 14, 14, "#111");
  g.setLineDash([9, 6]);
  line([win.a, pickup, win.b], "white", 4);
  g.setLineDash([]);
  const [x, y] = pickup;
  dot(x, y, 23, "#fff");
  dot(x, y, 19, "#101212");
  line(
    [
      [x - 10, y],
      [x + 10, y],
    ],
    "white",
    4,
  );
  line(
    [
      [x, y - 10],
      [x, y + 10],
    ],
    "white",
    4,
  );
  text("status", win.ok ? "Within deadline" : "All couriers late");
  text("result", names[win.id] + " · " + fmt(win.eta) + " min");
  text(
    "detail",
    (win.ok ? "Lowest feasible detour" : "Earliest late arrival") +
      " · +" +
      fmt(win.extra) +
      " km",
  );
  el("rank").innerHTML = colors
    .map((color, i) => {
      let r = plan.find((r) => r.id === i);
      return (
        '<div class="row" style="justify-content:space-between;margin-bottom:8px"><b style="color:' +
        color +
        '">' +
        "ABC"[i] +
        " / " +
        names[i] +
        "</b><small>" +
        fmt(r.eta) +
        " min · " +
        (r.ok ? "OK" : "Late") +
        "</small></div>"
      );
    })
    .join("");
}
pointer((x, y) => {
  pickup = [clip(x, 26, 934), clip(y, 26, 474)];
  draw();
}, true);
bind("speed", draw, " km/h");
bind("deadline", draw, " min");
el("reset").onclick = () => {
  pickup = [582, 307];
  offset = 0;
  draw();
};
el("cycle").onclick = () => {
  offset = (offset + 1) % 4;
  draw();
};
el("save").onclick = () =>
  save(
    "dispatch.json",
    JSON.stringify(
      {
        pickup,
        kmh: +el("speed").value,
        deadline: +el("deadline").value,
        depot,
        remaining: fleet.map((r) => r.slice(offset)),
        selected: plan[0],
        candidates: plan,
      },
      null,
      2,
    ),
  );
