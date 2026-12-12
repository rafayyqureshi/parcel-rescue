const sample = [
  [101, 80, 4],
  [578, 178, 5],
  [298, 415, 2],
  [321, 128, 5],
  [670, 411, 5],
  [411, 56, 4],
  [300, 315, 3],
  [591, 68, 5],
  [135, 280, 4],
  [726, 143, 2],
  [451, 371, 4],
  [193, 43, 4],
  [712, 314, 3],
  [192, 210, 2],
  [599, 302, 4],
  [504, 231, 4],
  [108, 396, 3],
  [222, 333, 3],
  [314, 224, 2],
  [456, 128, 3],
  [660, 97, 5],
  [555, 394, 2],
  [241, 157, 3],
  [63, 175, 3],
];
const colors = [
  "#3063e6",
  "#ed6b30",
  "#08a28a",
  "#814ed5",
  "#e54a78",
  "#a57b28",
];
const depot = { x: 394, y: 246 },
  map = $("map");
let stops,
  selected,
  focus,
  raw = false,
  plan,
  routes,
  drag;
function color(i) {
  return colors[i] || "hsl(" + ((i * 137.51) % 360) + " 67% 44%)";
}
function reset() {
  stops = sample.map(([x, y, q], i) => ({ x, y, q, id: i + 1 }));
  selected = 1;
  raw = false;
  $("cap").value = 23;
  $("method").value = "savings";
  $("speed").value = 35;
  update();
}
const point = (p) => p.x + "," + p.y;
const path = (r) => "M" + [depot, ...r, depot].map(point).join(" L");
const distance = (r) => Router.length(r, depot);
function city() {
  let blocks = "";
  for (let i = 0; i < 18; i++)
    for (let j = 0; j < 12; j++) {
      const x = i * 52 - 55,
        y = j * 55 - 50;
      blocks += `<rect x="${x}" y="${y}" width="45" height="48" rx="4" fill="${(i * 23 + j * 13) % 17 < 2 ? "#cde4d0" : "#e1e5e7"}"/>`;
      if ((i + j) % 4)
        blocks += `<path d="M${x + 8} ${y + 17}h28 M${x + 8} ${y + 32}h28" stroke="#f2f4f6" stroke-width="9"/>`;
    }
  return `<rect width="800" height="480" fill="#fbfcfc"/><g transform="rotate(-8 400 240)">${blocks}</g><path d="M-26 422 Q 96 328 176 333 S310 313 380 244 S498 40 566 66 S716 108 846 18" stroke="#bddcec" stroke-width="36" fill="none"/><path d="M-40 170 907 344 M175 -40 335 555 M593 -30 511 526 M-10 318 845 139" stroke="#fff" stroke-width="13" fill="none"/><g fill="#8e9fa6" font-family="Inter" font-weight="600" letter-spacing="3" font-size="10" text-anchor="middle"><text x="158" y="131">WEST END</text><text x="538" y="150">NORTH PARK</text><text x="492" y="449">RIVERSIDE</text><text x="618" y="248">GARDENS</text></g>`;
}
const base = city();
function draw() {
  const pieces = routes.map(
    (r, i) =>
      `<g opacity="${focus == null || focus === i ? 1 : 0.1}"><path d="${path(r)}" stroke="white" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="${path(r)}" stroke="${color(i)}" stroke-width="3.7" fill="none" stroke-linejoin="round"/></g>`,
  );
  const dots = routes.map((r, i) =>
    r
      .map(
        (p) =>
          `<g data-id="${p.id}" transform="translate(${p.x} ${p.y})" opacity="${focus == null || focus === i ? 1 : 0.35}"><title>Stop ${p.id}, ${p.q} units</title>${selected === p.id ? '<circle r="19" fill="#182b4e22" stroke="#152338" stroke-width="1.6"/>' : ""}<circle r="13.7" fill="${color(i)}" stroke="white" stroke-width="2.7"/><text y="4.3" font-size="12" fill="white" font-weight="700" text-anchor="middle">${p.id}</text></g>`,
      )
      .join(""),
  );
  map.innerHTML =
    base +
    pieces.join("") +
    `<g transform="translate(394 246)"><rect x="-15" y="-15" width="30" height="30" rx="5" transform="rotate(45)" fill="#172a47" stroke="#fff" stroke-width="3"/><path d="M-8 7V-2L0-8 8-2V7H3V0H-3V7Z" fill="#fff"/></g>` +
    dots.join("");
}
function update(keep = false) {
  if (!keep) focus = null;
  const cap = +$("cap").value,
    speed = +$("speed").value;
  plan = Router.solve(stops, depot, cap, $("method").value);
  routes = raw ? plan.base : plan.routes;
  const total = raw ? plan.raw : plan.total;
  $("raw").className = raw ? "active" : "";
  $("plan").className = raw ? "" : "active";
  const change = plan.raw ? (total / plan.raw - 1) * 100 : 0;
  kpis([
    ["Total distance", total.toFixed(1) + " km"],
    ["Trips required", routes.length],
    ["Combined driving", (total / speed).toFixed(1) + " h"],
    ["vs. input order", (change > 0 ? "+" : "") + change.toFixed(1) + "%"],
  ]);
  $("capText").textContent = cap + " units";
  $("speedText").textContent = speed + " km/h";
  $("picked").innerHTML = stops
    .map(
      (p) =>
        `<option value="${p.id}" ${p.id === selected ? "selected" : ""}>Stop ${p.id}</option>`,
    )
    .join("");
  $("count").textContent = stops.length + " stops";
  $("demand").value = stops.find((p) => p.id === selected).q;
  $("remove").disabled = stops.length === 1;
  $("focus").innerHTML = routes
    .map(
      (r, i) =>
        `<button class="${focus === i ? "activeTrip" : ""}" data-route="${i}"><span><i class="spot" style="background:${color(i)}"></i> Trip ${i + 1}</span><span>${distance(r).toFixed(1)} km</span></button>`,
    )
    .join("");
  $("routes").innerHTML = routes
    .map(
      (r, i) =>
        `<tr><td><i class="spot" style="background:${color(i)}"></i>${i + 1}</td><td>${r.map((p) => p.id).join(" · ")}</td><td>${Router.load(r)} / ${cap}</td><td>${distance(r).toFixed(1)} km</td><td>${Math.round((60 * distance(r)) / speed)} min</td></tr>`,
    )
    .join("");
  draw();
}
$("focus").onclick = (e) => {
  let t = e.target.closest("[data-route]");
  if (!t) return;
  let i = +t.dataset.route;
  focus = focus === i ? null : i;
  update(true);
};
$("animate").onclick = () => {
  draw();
  routes.forEach((r, i) => {
    if (focus != null && focus !== i) return;
    const node = document.createElementNS("http://www.w3.org/2000/svg", "g");
    node.innerHTML = `<circle r="9" fill="#141c2b" stroke="#fff" stroke-width="3"/><animateMotion dur="${Math.max(2, Math.min(9, distance(r) / 5))}s" path="${path(r)}" fill="freeze" begin="indefinite"/>`;
    map.append(node);
    node.lastElementChild.beginElement();
  });
};
function xy(e) {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
    map.getScreenCTM().inverse(),
  );
  return {
    x: Math.round(Math.min(780, Math.max(20, p.x))),
    y: Math.round(Math.min(460, Math.max(20, p.y))),
  };
}
map.onpointerdown = (e) => {
  if (drag || e.button !== 0) return;
  const g = e.target.closest("[data-id]");
  if (g) selected = +g.dataset.id;
  else {
    if (stops.length >= 60) return notice("Maximum 60 stops.");
    selected = Math.max(...stops.map((p) => p.id)) + 1;
    stops.push({ ...xy(e), q: 2, id: selected });
  }
  drag = stops.find((p) => p.id === selected);
  map.setPointerCapture(e.pointerId);
  update();
};
map.onpointermove = (e) => {
  if (drag) {
    Object.assign(drag, xy(e));
    draw();
  }
};
map.onpointerup = map.onpointercancel = () => {
  if (drag) {
    drag = null;
    update();
  }
};
$("remove").onclick = () => {
  stops = stops.filter((p) => p.id !== selected);
  selected = stops[0].id;
  update();
};
$("picked").onchange = (e) => {
  selected = +e.target.value;
  update();
};
$("demand").onchange = (e) => {
  let q = +e.target.value;
  if (Number.isInteger(q) && q > 0 && q <= 12)
    stops.find((p) => p.id === selected).q = q;
  else notice("Demand must be a whole number from 1 to 12.");
  update();
};
for (let id of ["cap", "speed", "method"])
  $(id).oninput = () => {
    raw = false;
    update();
  };
$("raw").onclick = () => {
  raw = true;
  update();
};
$("plan").onclick = () => {
  raw = false;
  update();
};
$("reset").onclick = reset;
$("upload").onclick = () =>
  dialog(
    "Load grid coordinates",
    '<p>Choose a CSV with columns x,y,demand and up to 60 stops. Horizontal values range from 20 to 780 and vertical values from 20 to 460. Demand is an integer between 1 and 12.</p><div class="tools"><button onclick="downloadStops()">Download example</button><button class="primary" onclick="$(\'file\').click()">Choose CSV</button></div>',
  );
function downloadStops() {
  saveFile(
    "example-stops.csv",
    "x,y,demand\n" + sample.map((p) => p.join(",")).join("\n"),
    "text/csv",
  );
}
$("file").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  $("modal").close();
  try {
    if (f.size > 50000) throw Error("Keep CSV files under 50 KB.");
    stops = Router.parse(await f.text());
    selected = 1;
    raw = false;
    update();
  } catch (err) {
    notice(err.message);
  }
  e.target.value = "";
};
$("export").onclick = () =>
  saveFile(
    "route-manifest.csv",
    "trip,order,stop,x,y,demand,trip_km,capacity\n" +
      routes
        .flatMap((r, i) =>
          r.map((p, j) =>
            [
              i + 1,
              j + 1,
              p.id,
              p.x,
              p.y,
              p.q,
              distance(r).toFixed(3),
              $("cap").value,
            ].join(","),
          ),
        )
        .join("\n"),
    "text/csv",
  );
$("help").onclick = () =>
  dialog(
    "A capacity-constrained plan",
    "<p>The sample is a fictional city. Stops have a position and demand. Each trip starts at the depot, carries at most one vehicle load and returns to the depot.</p><p>Clarke–Wright combines routes with high shared distance savings, then 2-opt reverses segments to shorten each trip. The alternative always picks the closest unserved stop that fits.</p><p>Input order fills vehicles sequentially. Distances are straight-line estimates. Drive time excludes traffic and service. Replay illustrates order. The algorithms are heuristics with no guarantee of an optimal plan.</p>",
  );
reset();
