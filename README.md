# Parcel Rescue
 
**Intercept a missed delivery.** Place an urgent pickup between moving couriers. Find the cheapest insertion and see who can still make the deadline.

[Live demo](https://parcel-rescue-rafay.netlify.app/) · [Technical notes](GUIDE.md) · [Release notes](RELEASE.md)

![Parcel Rescue workspace](preview.webp)

## Try it

Move the urgent parcel across the map, tighten the deadline and inspect the winning detour.

## Approach

Every insertion before a remaining stop or the depot is evaluated at constant speed. Feasible detours are ranked by added distance, otherwise earliest arrival wins. The map is a synthetic plane with no traffic or service times.

The companion **Fleet planner** view lets you explore a second workflow. Replan a fleet after a delivery change and compare capacity-aware routes against the input order.

## Run locally

Serve the static directory with Python 3 and open [localhost](http://127.0.0.1:8000/).

    python -m http.server 8000 --bind 127.0.0.1 --directory web

Run the 7 checks with Node.js 22 or newer.

    npm test

## Layout

- `web/core.js` implements the new experiment, with interaction and rendering in `web/tool.js`.
- `web/lab.html` contains the companion workspace.
- `tests/` includes automated numerical and behavior checks.
- `GUIDE.md` documents the method, limitations and data.

Inputs are processed locally. No hosted API, secret or package installation is required for the demo. See the bundled notices for font, icon and data credits.

Part of Rafay Qureshi’s studio. Built with AI assistance.
